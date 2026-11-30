---
title: "Prerequisites"
date: 2026-11-27
weight: 2
chapter: false
pre: " <b> 5.2. </b> "
---

### Account and Permissions
- An AWS account with MFA on the root user and on the IAM user used for deployment. Do not deploy as root.
- The deployment user must be able to create the services used here, including IAM roles. The demo used an administrator user; narrow this in a real environment.
- A cost alert configured in AWS Budgets.

### IAM permissions needed for deployment

{{% notice info %}}
The demo was deployed with an administrator user. The narrower policy below was **derived from the script commands and has not been tested** with a user holding only these permissions. If you get `AccessDenied`, add the missing action that is reported. It covers creation only and **has no delete permissions** for clean-up.
{{% /notice %}}

Replace `ACCOUNT_ID` with your account ID. To use `aws login`, the user also needs the AWS managed policy `SignInLocalDevelopmentAccess`.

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
- Primary: **Singapore (`ap-southeast-1`)**.
- The CloudFront web ACL is created with **Global** scope (`us-east-1`).

### Tools
- AWS CLI v2, version 2.32 or later to use `aws login`.
- Node.js LTS if you want to package or test the code locally.

```powershell
aws login --profile map
```

```powershell
aws sts get-caller-identity --profile map
```

### Attached Source Code

Deployment script: [deploy.mjs](/attachments/scripts/deploy.mjs)
| Component | Files |
| --- | --- |
| List incidents Lambda | [map/index.mjs](/attachments/lambdas/map/index.mjs) |
| Report Lambda | [report/index.mjs](/attachments/lambdas/report/index.mjs) |
| Vote Lambda | [vote/index.mjs](/attachments/lambdas/vote/index.mjs) |
| Moderation Lambda | [moderation/index.mjs](/attachments/lambdas/moderation/index.mjs) |
| Clean-up Lambda | [cleanup/index.mjs](/attachments/lambdas/cleanup/index.mjs) |
| Frontend | [index.html](/attachments/frontend/index.html), [app.js](/attachments/frontend/app.js), [style.css](/attachments/frontend/style.css), [config.js](/attachments/frontend/config.js) |

The attached `config.js` has an **empty API key**. Never push keys, passwords or secrets to GitHub. Comments and user-facing messages in the code are in Vietnamese.
