---
title: "Deployment Steps"
date: 2026-11-27
weight: 4
chapter: false
pre: " <b> 5.4. </b> "
---

{{% notice info %}}
The demo was deployed with the **AWS CLI**. The Console steps below describe the same configuration but **have not been re-run in the Console**; button names may differ. Replace `ACCOUNT`, `FRONT_BUCKET`, `UPLOAD_BUCKET`, `TOPIC_ARN` and `CF_DOMAIN` with your values.
{{% /notice %}}

## Option A: deploy with the script

{{% notice warning %}}
The script **creates billable resources**. [deploy.mjs](/attachments/scripts/deploy.mjs) is a consolidated, sanitised version of the scripts used for deployment. It has only been **dry-run** (`DRY_RUN=1`), not re-run on an empty account. It targets Windows and uses fixed resource names, so do not run it over an existing deployment.
{{% /notice %}}

Keep the `scripts`, `iam`, `lambdas` and `frontend` folders side by side (`static/attachments` in the repository). Dry-run first, which makes no AWS calls:

```powershell
$env:ALERT_EMAIL='you@example.com'; $env:DRY_RUN='1'; node .\scripts\deploy.mjs
```

Real deployment, after `aws login --profile map`:

```powershell
$env:ALERT_EMAIL='you@example.com'; $env:DRY_RUN='0'; $env:AWS_PROFILE='map'; node .\scripts\deploy.mjs
```

The script keeps secrets and the `config.js` containing the API key in `.roadmap-deploy` under your user folder, outside the repository. Do not share that folder.

## Option B: step by step in the Console

{{% notice note %}}
The Console screenshots below were taken on 28 and 30 November 2026 and show resources **created with the AWS CLI**. Account IDs, email and API addresses are cropped out or masked.
{{% /notice %}}

## Step 1: DynamoDB
Create two on-demand tables. `Incidents` has partition key `incidentId` (String) and GSI `status-expiresAt-index` with `status` (String), `expiresAt` (Number), projection All. `Votes` has partition key `incidentId` and sort key `voterId`. Enable TTL on the `ttl` attribute.

![The two on-demand tables](/images/console/01-dynamodb-tables.png)

*Figure 5: The two on-demand tables.*

![The status-expiresAt-index](/images/console/02-dynamodb-gsi.png)

*Figure 6: The status-expiresAt-index.*

## Step 2: S3 and SNS
- Create the frontend and upload buckets and keep **Block all public access** on.
- Upload bucket: a lifecycle rule deletes objects under `uploads/` after 10 days.
- SNS topic `map-moderation`; subscribe an email address and confirm it.

![All public access blocked on the upload bucket](/images/console/03-s3-block-public.png)

*Figure 7: All public access blocked on the upload bucket.*

![The expire-uploads lifecycle rule is enabled](/images/console/05-s3-lifecycle.png)

*Figure 8: The expire-uploads lifecycle rule is enabled.*

![The SNS email subscription is confirmed](/images/console/06-sns-confirmed.png)

*Figure 9: The SNS email subscription is confirmed.*

## Step 3: Lambda and IAM
Create 5 functions: Node.js 22.x, arm64, 256 MB, handler `index.handler`. Paste the code from the [attachments](../5.2-prerequisites/).

| Function | Timeout | Environment variables |
| --- | --- | --- |
| `map-api` | 10 s | `INCIDENTS_TABLE`, `UPLOAD_BUCKET`, `ORIGIN_SECRET` |
| `map-report` | 10 s | `INCIDENTS_TABLE`, `UPLOAD_BUCKET`, `ORIGIN_SECRET`, `EXPIRE_HOURS` |
| `map-vote` | 10 s | `INCIDENTS_TABLE`, `VOTES_TABLE`, `ORIGIN_SECRET`, `VOTE_SALT`, `GONE_THRESHOLD` |
| `map-moderation` | 30 s | `INCIDENTS_TABLE`, `SNS_TOPIC_ARN` |
| `map-cleanup` | 60 s | `INCIDENTS_TABLE` |

`ORIGIN_SECRET` and `VOTE_SALT` are two different random strings.

Each function has its own role with basic logging plus:

| Function | Actions | Scope |
| --- | --- | --- |
| `map-api` | `dynamodb:Query`; `s3:GetObject` | GSI; `UPLOAD_BUCKET/uploads/*` |
| `map-report` | `dynamodb:PutItem`; `s3:PutObject`; `geo-places:ReverseGeocode` | `Incidents`; `uploads/*`; default provider |
| `map-vote` | `dynamodb:PutItem`; `dynamodb:UpdateItem` | `Votes`; `Incidents` |
| `map-moderation` | `dynamodb:UpdateItem`; `s3:GetObject`; `rekognition:DetectModerationLabels`, `rekognition:DetectLabels`; `sns:Publish` | `Incidents`; `uploads/*`; `*`; topic |
| `map-cleanup` | `dynamodb:Query`; `dynamodb:UpdateItem` | GSI; `Incidents` |

Before pasting, replace `ACCOUNT_ID` and `UPLOAD_BUCKET`. All 5 Lambda roles share this trust policy:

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

Also attach the AWS managed policy `AWSLambdaBasicExecutionRole`, then add the matching inline policy.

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

Presigned URL code in `map-report`:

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

Finally, add an **event notification** on the upload bucket: all object create events, prefix `uploads/`, suffix `.jpg`, destination `map-moderation`.

![The five Lambda functions](/images/console/07-lambda-functions.png)

*Figure 10: The five Lambda functions.*

![map-moderation is triggered by S3](/images/console/08-lambda-s3-trigger.png)

*Figure 11: map-moderation is triggered by S3.*

![A separate role for each function and the schedule](/images/console/09-iam-roles.png)

*Figure 12: A separate role for each function and the schedule.*

![The map-moderation policy (shown in the editor)](/images/console/10-iam-moderation-policy.png)

*Figure 13: The map-moderation policy (shown in the editor).*

## Step 4: API Gateway
Create a Regional REST API with `GET /api/incidents`, `POST /api/reports` and `POST /api/votes`, all using Lambda proxy integration. Deploy stage `prod` with throttling rate 20 and burst 40.

![The three REST API routes](/images/console/11-api-resources.png)

*Figure 14: The three REST API routes.*

![The prod stage: rate 20, burst 40](/images/console/12-api-throttling.png)

*Figure 15: The prod stage: rate 20, burst 40.*

## Step 5: WAF and CloudFront
A CloudFront-scope web ACL with 3 rules:
1. `AWSManagedRulesCommonRuleSet`.
2. Per-IP rate rule: 500 requests per 5 minutes.
3. Per-IP rate rule: 20 requests per 5 minutes for URIs starting with `/api/reports`.

Distribution:
- Frontend origin: S3 with OAC and a bucket policy; default root object `index.html`.
- API origin: the execute-api domain, origin path `/prod`, custom header `X-Origin-Verify` set to `ORIGIN_SECRET`.
- Behavior `/api/*`: HTTPS only, all methods, `CachingDisabled`, `AllViewerExceptHostHeader`.
- Attach the web ACL.

Upload bucket CORS:

```json
[{"AllowedOrigins":["https://CF_DOMAIN"],"AllowedMethods":["PUT","GET"],
  "AllowedHeaders":["content-type","if-none-match"],"MaxAgeSeconds":3000}]
```

![Upload bucket CORS limited to the web domain](/images/console/04-s3-cors.png)

*Figure 16: Upload bucket CORS limited to the web domain.*

![The two distribution origins](/images/console/13-cloudfront-origins.png)

*Figure 17: The two distribution origins.*

![The /api/* and default behaviors](/images/console/14-cloudfront-behaviors.png)

*Figure 18: The /api/* and default behaviors.*

![The three web ACL rules](/images/console/15-waf-rules.png)

*Figure 19: The three web ACL rules.*

![rate-all: 500 requests per 5 minutes](/images/console/16-waf-rate-all.png)

*Figure 20: rate-all: 500 requests per 5 minutes.*

![rate-reports: 20 requests per 5 minutes (the path condition is not visible)](/images/console/17-waf-rate-reports.png)

*Figure 21: rate-reports: 20 requests per 5 minutes (the path condition is not visible).*

## Step 6: Amazon Location and Frontend
Create an API key limited to Maps actions, with referer `https://CF_DOMAIN/*` and an expiry date. Put the key in your **local** `config.js`, then upload the 4 frontend files to the root of the frontend bucket.

```powershell
aws s3 cp .\frontend s3://FRONT_BUCKET/ --recursive --profile map
```

![The API key restricted to the Maps resource and referer](/images/console/18-location-key.png)

*Figure 22: The API key restricted to the Maps resource and referer.*

## Step 7: Schedule and Monitoring
- EventBridge Scheduler: `rate(15 minutes)`, target `map-cleanup`.
- The schedule role uses this trust policy and permission (the Console can create an equivalent role):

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

- 14-day retention on all 5 log groups.
- Alarms on `map-moderation` `Errors` and API `5XXError`, threshold 1 in 5 minutes, sent to SNS.

![The map-cleanup schedule, captured on 28 November while paused](/images/console/19-scheduler.png)

*Figure 23: The map-cleanup schedule, captured on 28 November while paused.*

![Five log groups with 2-week retention](/images/console/20-log-groups.png)

*Figure 24: Five log groups with 2-week retention.*

![Both alarms in the OK state](/images/console/21-alarms.png)

*Figure 25: Both alarms in the OK state.*
