---
title: "Architecture and Data Flow"
date: 2026-11-27
weight: 3
chapter: false
pre: " <b> 5.3. </b> "
---

![Architecture diagram](/images/architecture.jpg)

*Figure 3: AWS architecture of the system.*

### Data Flow
1. **Open the site:** user → CloudFront (with WAF) → frontend S3 bucket through OAC.
2. **Load the map:** the browser calls Amazon Location Maps with a domain-restricted API key.
3. **List incidents:** `GET /api/incidents` → CloudFront → API Gateway → Map Lambda → DynamoDB. The Lambda returns presigned URLs for the images.
4. **Submit:** `POST /api/reports` → the Report Lambda calls ReverseGeocode, stores a `PENDING` item and returns a presigned URL. The browser `PUT`s the image straight to the upload bucket.
5. **Moderate:** S3 `ObjectCreated` → Moderation Lambda → Rekognition → `APPROVED` or `REJECTED`; rejections are published to SNS.
6. **Vote:** `POST /api/votes` → the Vote Lambda records the vote and increments the counter in one transaction.
7. **Expire:** EventBridge Scheduler (every 15 minutes) → Clean-up Lambda → `EXPIRED`.

CloudWatch alarms publish to the same SNS topic. The email recipient is the moderator and must confirm the subscription first.

### Why These Services
| Service | Reason |
| --- | --- |
| Lambda, API Gateway | No servers to manage, billed per use |
| DynamoDB on-demand | Key and index queries, transactions and TTL |
| S3 | Stores the frontend and images, with lifecycle rules |
| CloudFront, WAF | HTTPS (needed for camera and GPS), one domain for web and API, request limits |
| Rekognition | Ready-made image analysis, no model training |
| Amazon Location | Maps and reverse geocoding within AWS |
| EventBridge, SNS, CloudWatch | Scheduling, notifications, logs and alarms |
| IAM, AWS Budgets | Permissions and cost alerts |

### Data Model
| Table | Key | Notes |
| --- | --- | --- |
| `Incidents` | `incidentId` | GSI `status-expiresAt-index` (`status`, `expiresAt`) |
| `Votes` | `incidentId` + `voterId` | `voterId` is the SHA-256 of a salt and the IP |

Status lifecycle: `PENDING` → `APPROVED` or `REJECTED`; expired `PENDING`/`APPROVED` → `EXPIRED`.
