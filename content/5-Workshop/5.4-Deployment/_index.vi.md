---
title: "Các bước triển khai"
date: 2026-11-27
weight: 4
chapter: false
pre: " <b> 5.4. </b> "
---

{{% notice info %}}
Hệ thống demo được triển khai bằng **AWS CLI**. Các bước Console dưới đây mô tả cùng cấu hình nhưng **chưa được làm thử lại trên Console**; tên nút có thể khác. Thay `ACCOUNT`, `FRONT_BUCKET`, `UPLOAD_BUCKET`, `TOPIC_ARN`, `CF_DOMAIN` bằng giá trị của bạn.
{{% /notice %}}

## Cách A: triển khai bằng script

{{% notice warning %}}
Script **tạo tài nguyên có tính phí**. [deploy.mjs](/attachments/scripts/deploy.mjs) được gộp và bỏ thông tin riêng từ các script đã dùng khi triển khai. Bản gộp này mới được **chạy giả lập** (`DRY_RUN=1`), chưa chạy lại trên tài khoản trống. Script chạy trên Windows và dùng tên tài nguyên cố định, nên không chạy chồng lên một bản đã triển khai.
{{% /notice %}}

Tải các thư mục `scripts`, `iam`, `lambdas`, `frontend` và giữ chúng nằm cạnh nhau trong cùng một thư mục (trong repo là `static/attachments`). Chạy thử trước, không gọi AWS:

```powershell
$env:ALERT_EMAIL='you@example.com'; $env:DRY_RUN='1'; node .\scripts\deploy.mjs
```

Triển khai thật, sau khi đã `aws login --profile map`:

```powershell
$env:ALERT_EMAIL='you@example.com'; $env:DRY_RUN='0'; $env:AWS_PROFILE='map'; node .\scripts\deploy.mjs
```

Script lưu chuỗi bí mật và `config.js` có API key trong thư mục `.roadmap-deploy` ở thư mục người dùng, ngoài repo. Không chia sẻ thư mục này.

## Cách B: làm từng bước trên Console

{{% notice note %}}
Ảnh Console bên dưới chụp ngày 28 và 30/11/2026, cho thấy cấu hình của tài nguyên **được tạo bằng AWS CLI**. Account ID, email và địa chỉ API đã được cắt hoặc che.
{{% /notice %}}

## Bước 1: DynamoDB
Tạo hai bảng on-demand. `Incidents` có partition key `incidentId` (String) và GSI `status-expiresAt-index` với `status` (String), `expiresAt` (Number), projection All. `Votes` có partition key `incidentId`, sort key `voterId`. Bật TTL trên thuộc tính `ttl`.

![Hai bảng on-demand](/images/console/01-dynamodb-tables.png)

*Hình 5: Hai bảng on-demand.*

![Chỉ mục status-expiresAt-index](/images/console/02-dynamodb-gsi.png)

*Hình 6: Chỉ mục status-expiresAt-index.*

## Bước 2: S3 và SNS
- Tạo bucket giao diện và bucket ảnh, giữ **Block all public access**.
- Bucket ảnh: lifecycle xoá object trong `uploads/` sau 10 ngày.
- SNS topic `map-moderation`, đăng ký email và bấm link xác nhận.

![Bucket ảnh chặn toàn bộ truy cập công khai](/images/console/03-s3-block-public.png)

*Hình 7: Bucket ảnh chặn toàn bộ truy cập công khai.*

![Luật lifecycle expire-uploads đang bật](/images/console/05-s3-lifecycle.png)

*Hình 8: Luật lifecycle expire-uploads đang bật.*

![Đăng ký email SNS đã xác nhận](/images/console/06-sns-confirmed.png)

*Hình 9: Đăng ký email SNS đã xác nhận.*

## Bước 3: Lambda và IAM
Tạo 5 function, runtime Node.js 22.x, kiến trúc arm64, 256 MB, handler `index.handler`. Dán mã từ [phần đính kèm](../5.2-prerequisites/).

| Function | Timeout | Biến môi trường |
| --- | --- | --- |
| `map-api` | 10 s | `INCIDENTS_TABLE`, `UPLOAD_BUCKET`, `ORIGIN_SECRET` |
| `map-report` | 10 s | `INCIDENTS_TABLE`, `UPLOAD_BUCKET`, `ORIGIN_SECRET`, `EXPIRE_HOURS` |
| `map-vote` | 10 s | `INCIDENTS_TABLE`, `VOTES_TABLE`, `ORIGIN_SECRET`, `VOTE_SALT`, `GONE_THRESHOLD` |
| `map-moderation` | 30 s | `INCIDENTS_TABLE`, `SNS_TOPIC_ARN` |
| `map-cleanup` | 60 s | `INCIDENTS_TABLE` |

`ORIGIN_SECRET` và `VOTE_SALT` là hai chuỗi ngẫu nhiên khác nhau.

Mỗi function có role riêng gồm quyền ghi log cơ bản và quyền sau:

| Function | Quyền | Phạm vi |
| --- | --- | --- |
| `map-api` | `dynamodb:Query`; `s3:GetObject` | GSI; `UPLOAD_BUCKET/uploads/*` |
| `map-report` | `dynamodb:PutItem`; `s3:PutObject`; `geo-places:ReverseGeocode` | `Incidents`; `uploads/*`; provider mặc định |
| `map-vote` | `dynamodb:PutItem`; `dynamodb:UpdateItem` | `Votes`; `Incidents` |
| `map-moderation` | `dynamodb:UpdateItem`; `s3:GetObject`; `rekognition:DetectModerationLabels`, `rekognition:DetectLabels`; `sns:Publish` | `Incidents`; `uploads/*`; `*`; topic |
| `map-cleanup` | `dynamodb:Query`; `dynamodb:UpdateItem` | GSI; `Incidents` |

Trước khi dán, thay `ACCOUNT_ID` và `UPLOAD_BUCKET`. Trust policy dùng chung cho 5 role Lambda:

[trust-lambda.json](/attachments/iam/trust-lambda.json)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "lambda.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
```

Gắn thêm policy do AWS quản lý `AWSLambdaBasicExecutionRole`, rồi thêm inline policy tương ứng.

#### map-api

[map-api.json](/attachments/iam/map-api.json)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "dynamodb:Query",
      "Resource": "arn:aws:dynamodb:ap-southeast-1:ACCOUNT_ID:table/Incidents/index/status-expiresAt-index"
    },
    {
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::UPLOAD_BUCKET/uploads/*"
    }
  ]
}
```

#### map-report

[map-report.json](/attachments/iam/map-report.json)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "dynamodb:PutItem",
      "Resource": "arn:aws:dynamodb:ap-southeast-1:ACCOUNT_ID:table/Incidents"
    },
    {
      "Effect": "Allow",
      "Action": "s3:PutObject",
      "Resource": "arn:aws:s3:::UPLOAD_BUCKET/uploads/*"
    },
    {
      "Effect": "Allow",
      "Action": "geo-places:ReverseGeocode",
      "Resource": "arn:aws:geo-places:ap-southeast-1::provider/default"
    }
  ]
}
```

#### map-vote

[map-vote.json](/attachments/iam/map-vote.json)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "dynamodb:PutItem",
      "Resource": "arn:aws:dynamodb:ap-southeast-1:ACCOUNT_ID:table/Votes"
    },
    {
      "Effect": "Allow",
      "Action": "dynamodb:UpdateItem",
      "Resource": "arn:aws:dynamodb:ap-southeast-1:ACCOUNT_ID:table/Incidents"
    }
  ]
}
```

#### map-moderation

[map-moderation.json](/attachments/iam/map-moderation.json)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "dynamodb:UpdateItem",
      "Resource": "arn:aws:dynamodb:ap-southeast-1:ACCOUNT_ID:table/Incidents"
    },
    {
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::UPLOAD_BUCKET/uploads/*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "rekognition:DetectModerationLabels",
        "rekognition:DetectLabels"
      ],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": "sns:Publish",
      "Resource": "arn:aws:sns:ap-southeast-1:ACCOUNT_ID:map-moderation"
    }
  ]
}
```

#### map-cleanup

[map-cleanup.json](/attachments/iam/map-cleanup.json)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "dynamodb:Query",
      "Resource": "arn:aws:dynamodb:ap-southeast-1:ACCOUNT_ID:table/Incidents/index/status-expiresAt-index"
    },
    {
      "Effect": "Allow",
      "Action": "dynamodb:UpdateItem",
      "Resource": "arn:aws:dynamodb:ap-southeast-1:ACCOUNT_ID:table/Incidents"
    }
  ]
}
```

Đoạn mã tạo presigned URL trong `map-report`:

```javascript
const uploadUrl = await getSignedUrl(
  s3,
  new PutObjectCommand({
    Bucket: process.env.UPLOAD_BUCKET, Key: imageKey,
    ContentType: 'image/jpeg', ContentLength: body.imageSize, IfNoneMatch: '*',
  }),
  { expiresIn: 300, signableHeaders: new Set(['content-type']) },
);
```

Cuối cùng, trong bucket ảnh tạo **Event notification**: All object create events, prefix `uploads/`, suffix `.jpg`, đích `map-moderation`.

![Năm Lambda function](/images/console/07-lambda-functions.png)

*Hình 10: Năm Lambda function.*

![map-moderation được S3 kích hoạt](/images/console/08-lambda-s3-trigger.png)

*Hình 11: map-moderation được S3 kích hoạt.*

![Role riêng cho từng function và cho lịch chạy](/images/console/09-iam-roles.png)

*Hình 12: Role riêng cho từng function và cho lịch chạy.*

![Policy của map-moderation (đang mở ở trình soạn thảo)](/images/console/10-iam-moderation-policy.png)

*Hình 13: Policy của map-moderation (đang mở ở trình soạn thảo).*

## Bước 4: API Gateway
Tạo REST API Regional với `GET /api/incidents`, `POST /api/reports`, `POST /api/votes`, đều dùng Lambda proxy integration. Deploy stage `prod`, đặt throttling rate 20, burst 40.

![Ba route của REST API](/images/console/11-api-resources.png)

*Hình 14: Ba route của REST API.*

![Stage prod: rate 20, burst 40](/images/console/12-api-throttling.png)

*Hình 15: Stage prod: rate 20, burst 40.*

## Bước 5: WAF và CloudFront
Web ACL phạm vi CloudFront gồm 3 rule:
1. `AWSManagedRulesCommonRuleSet`.
2. Rate-based theo IP: 500 request/5 phút.
3. Rate-based theo IP: 20 request/5 phút cho URI bắt đầu bằng `/api/reports`.

Distribution:
- Origin giao diện: S3 với OAC và bucket policy; default root object `index.html`.
- Origin API: domain execute-api, origin path `/prod`, custom header `X-Origin-Verify` bằng `ORIGIN_SECRET`.
- Behavior `/api/*`: HTTPS only, đủ các method, `CachingDisabled`, `AllViewerExceptHostHeader`.
- Gắn web ACL.

CORS của bucket ảnh:

```json
[{"AllowedOrigins":["https://CF_DOMAIN"],"AllowedMethods":["PUT","GET"],
  "AllowedHeaders":["content-type","if-none-match"],"MaxAgeSeconds":3000}]
```

![CORS của bucket ảnh chỉ cho domain của web](/images/console/04-s3-cors.png)

*Hình 16: CORS của bucket ảnh chỉ cho domain của web.*

![Hai origin của distribution](/images/console/13-cloudfront-origins.png)

*Hình 17: Hai origin của distribution.*

![Behavior /api/* và mặc định](/images/console/14-cloudfront-behaviors.png)

*Hình 18: Behavior /api/* và mặc định.*

![Ba rule của web ACL](/images/console/15-waf-rules.png)

*Hình 19: Ba rule của web ACL.*

![rate-all: 500 request trong 5 phút](/images/console/16-waf-rate-all.png)

*Hình 20: rate-all: 500 request trong 5 phút.*

![rate-reports: 20 request trong 5 phút (ảnh không hiển thị điều kiện đường dẫn)](/images/console/17-waf-rate-reports.png)

*Hình 21: rate-reports: 20 request trong 5 phút (ảnh không hiển thị điều kiện đường dẫn).*

## Bước 6: Amazon Location và giao diện
Tạo API key chỉ cho action Maps, giới hạn referer `https://CF_DOMAIN/*`, đặt ngày hết hạn. Điền key vào `config.js` **trên máy**, rồi tải 4 file giao diện lên gốc bucket giao diện.

```powershell
aws s3 cp .\frontend s3://FRONT_BUCKET/ --recursive --profile map
```

![API key giới hạn tài nguyên Maps và referer](/images/console/18-location-key.png)

*Hình 22: API key giới hạn tài nguyên Maps và referer.*

## Bước 7: Lịch dọn dẹp và giám sát
- EventBridge Scheduler: `rate(15 minutes)`, target `map-cleanup`.
- Role của schedule dùng trust policy và quyền dưới đây (Console có thể tự tạo role tương đương):

[trust-scheduler.json](/attachments/iam/trust-scheduler.json)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "scheduler.amazonaws.com"
      },
      "Action": "sts:AssumeRole",
      "Condition": {
        "StringEquals": {
          "aws:SourceAccount": "ACCOUNT_ID"
        }
      }
    }
  ]
}
```

[map-scheduler.json](/attachments/iam/map-scheduler.json)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "lambda:InvokeFunction",
      "Resource": "arn:aws:lambda:ap-southeast-1:ACCOUNT_ID:function:map-cleanup"
    }
  ]
}
```

- Log retention 14 ngày cho cả 5 log group.
- Alarm `Errors` của `map-moderation` và `5XXError` của API, ngưỡng từ 1 trong 5 phút, gửi tới SNS.

![Lịch map-cleanup, chụp ngày 28/11 khi đang tạm tắt](/images/console/19-scheduler.png)

*Hình 23: Lịch map-cleanup, chụp ngày 28/11 khi đang tạm tắt.*

![Năm log group lưu 2 tuần](/images/console/20-log-groups.png)

*Hình 24: Năm log group lưu 2 tuần.*

![Hai cảnh báo ở trạng thái OK](/images/console/21-alarms.png)

*Hình 25: Hai cảnh báo ở trạng thái OK.*
