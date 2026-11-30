---
title: "Điều kiện tiên quyết"
date: 2026-11-27
weight: 2
chapter: false
pre: " <b> 5.2. </b> "
---

### Tài khoản và quyền
- Tài khoản AWS đã bật MFA cho root và cho IAM user dùng để triển khai. Không dùng root để triển khai.
- User triển khai cần quyền tạo các dịch vụ trong bài, gồm cả IAM role. Bản demo dùng user quản trị; trong môi trường thật nên thu hẹp quyền.
- Đã đặt cảnh báo chi phí trong AWS Budgets.

### Quyền IAM cần để triển khai

{{% notice info %}}
Bản demo được triển khai bằng user có quyền quản trị. Policy dưới đây thu hẹp hơn, được **suy ra từ các lệnh trong script và chưa được thử** với một user chỉ có quyền này. Nếu gặp `AccessDenied`, bổ sung đúng action được báo thiếu. Policy dành cho việc tạo mới, **không gồm quyền xoá** để dọn dẹp.
{{% /notice %}}

Thay `ACCOUNT_ID` bằng ID tài khoản của bạn. Để dùng `aws login`, user còn cần policy do AWS quản lý `SignInLocalDevelopmentAccess`.

File: [deployer-policy.json](/attachments/iam/deployer-policy.json)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:CreateTable",
        "dynamodb:DescribeTable",
        "dynamodb:UpdateTimeToLive",
        "dynamodb:TagResource"
      ],
      "Resource": [
        "arn:aws:dynamodb:ap-southeast-1:ACCOUNT_ID:table/Incidents",
        "arn:aws:dynamodb:ap-southeast-1:ACCOUNT_ID:table/Votes"
      ]
    },
    {
      "Effect": "Allow",
      "Action": [
        "s3:CreateBucket",
        "s3:PutBucketPublicAccessBlock",
        "s3:PutLifecycleConfiguration",
        "s3:PutBucketNotification",
        "s3:PutBucketPolicy",
        "s3:PutBucketCORS",
        "s3:PutObject"
      ],
      "Resource": [
        "arn:aws:s3:::map-frontend-ACCOUNT_ID",
        "arn:aws:s3:::map-frontend-ACCOUNT_ID/*",
        "arn:aws:s3:::map-uploads-ACCOUNT_ID"
      ]
    },
    {
      "Effect": "Allow",
      "Action": [
        "sns:CreateTopic",
        "sns:Subscribe",
        "sns:TagResource"
      ],
      "Resource": "arn:aws:sns:ap-southeast-1:ACCOUNT_ID:map-moderation"
    },
    {
      "Effect": "Allow",
      "Action": [
        "iam:CreateRole",
        "iam:TagRole",
        "iam:PutRolePolicy"
      ],
      "Resource": "arn:aws:iam::ACCOUNT_ID:role/map-*"
    },
    {
      "Effect": "Allow",
      "Action": "iam:AttachRolePolicy",
      "Resource": "arn:aws:iam::ACCOUNT_ID:role/map-*",
      "Condition": {
        "ArnEquals": {
          "iam:PolicyARN": "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
        }
      }
    },
    {
      "Effect": "Allow",
      "Action": "iam:PassRole",
      "Resource": "arn:aws:iam::ACCOUNT_ID:role/map-*",
      "Condition": {
        "StringEquals": {
          "iam:PassedToService": [
            "lambda.amazonaws.com",
            "scheduler.amazonaws.com"
          ]
        }
      }
    },
    {
      "Effect": "Allow",
      "Action": [
        "lambda:CreateFunction",
        "lambda:UpdateFunctionCode",
        "lambda:GetFunction",
        "lambda:GetFunctionConfiguration",
        "lambda:AddPermission",
        "lambda:TagResource"
      ],
      "Resource": "arn:aws:lambda:ap-southeast-1:ACCOUNT_ID:function:map-*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "logs:CreateLogGroup",
        "logs:PutRetentionPolicy"
      ],
      "Resource": "arn:aws:logs:ap-southeast-1:ACCOUNT_ID:log-group:/aws/lambda/map-*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "apigateway:GET",
        "apigateway:POST",
        "apigateway:PUT",
        "apigateway:PATCH"
      ],
      "Resource": "arn:aws:apigateway:ap-southeast-1::/*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "wafv2:CreateWebACL",
        "wafv2:GetWebACL",
        "wafv2:TagResource"
      ],
      "Resource": [
        "arn:aws:wafv2:us-east-1:ACCOUNT_ID:global/webacl/map-web-acl/*",
        "arn:aws:wafv2:us-east-1:ACCOUNT_ID:global/managedruleset/*/*"
      ]
    },
    {
      "Effect": "Allow",
      "Action": [
        "cloudfront:CreateOriginAccessControl",
        "cloudfront:CreateDistribution",
        "cloudfront:GetDistribution",
        "cloudfront:TagResource"
      ],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "geo:CreateKey",
        "geo:DescribeKey",
        "geo:TagResource"
      ],
      "Resource": "arn:aws:geo:ap-southeast-1:ACCOUNT_ID:api-key/map-web"
    },
    {
      "Effect": "Allow",
      "Action": "scheduler:CreateSchedule",
      "Resource": "arn:aws:scheduler:ap-southeast-1:ACCOUNT_ID:schedule/default/map-cleanup"
    },
    {
      "Effect": "Allow",
      "Action": "cloudwatch:PutMetricAlarm",
      "Resource": "arn:aws:cloudwatch:ap-southeast-1:ACCOUNT_ID:alarm:map-*"
    }
  ]
}
```

### Region
- Chính: **Singapore (`ap-southeast-1`)**.
- Web ACL cho CloudFront: tạo ở phạm vi **Global** (`us-east-1`).

### Công cụ
- AWS CLI v2 từ bản 2.32 nếu đăng nhập bằng `aws login`.
- Node.js bản LTS nếu muốn đóng gói hoặc kiểm tra mã trên máy.

```powershell
aws login --profile map
```

```powershell
aws sts get-caller-identity --profile map
```

### Mã nguồn đính kèm

Script triển khai: [deploy.mjs](/attachments/scripts/deploy.mjs)
| Thành phần | File |
| --- | --- |
| Lambda xem sự cố | [map/index.mjs](/attachments/lambdas/map/index.mjs) |
| Lambda nhận báo cáo | [report/index.mjs](/attachments/lambdas/report/index.mjs) |
| Lambda bình chọn | [vote/index.mjs](/attachments/lambdas/vote/index.mjs) |
| Lambda kiểm duyệt | [moderation/index.mjs](/attachments/lambdas/moderation/index.mjs) |
| Lambda dọn dẹp | [cleanup/index.mjs](/attachments/lambdas/cleanup/index.mjs) |
| Giao diện | [index.html](/attachments/frontend/index.html), [app.js](/attachments/frontend/app.js), [style.css](/attachments/frontend/style.css), [config.js](/attachments/frontend/config.js) |

File `config.js` đính kèm đã **để trống API key**. Không đưa key, mật khẩu hay chuỗi bí mật lên GitHub.
