---
title: "Proposal"
date: 2026-11-27
weight: 2
chapter: false
pre: " <b> 2. </b> "
---

# Community Incident Map
## An AWS Serverless Solution for Reporting and Tracking Traffic Incidents

**Team:** DongCamCongKho (Le Duc Gia Bao – SE203495, Huynh Quang Tri – SE203594)

### 1. Executive Summary
The Community Incident Map is a website where road users report flooding, congestion, accidents or road damage with a photo and a location. Others view incidents on a map and vote on whether they are still there. Photos are moderated automatically before they appear, and each report expires after 24 hours. The system uses AWS serverless services, so there are no servers to manage and most costs follow usage. The project scope is a demo-scale prototype that runs in a browser and requires no sign-in.

### 2. Problem Statement
### What’s the Problem?
Road users find it hard to learn in time where there is an incident. Scattered posts often lack an exact location or a supporting photo and do not say whether the incident has ended. Accepting photos from anyone also exposes the system to inappropriate images, off-topic images and spam.

### The Solution
The web interface is stored in a private Amazon S3 bucket and delivered through Amazon CloudFront, protected by AWS WAF. Amazon API Gateway and AWS Lambda handle listing, reporting and voting, with data in Amazon DynamoDB. The browser uploads photos directly to a private S3 bucket using presigned URLs. Amazon Rekognition checks the photos, Amazon SNS notifies a moderator about rejections, Amazon Location Service provides maps and addresses, and Amazon EventBridge Scheduler triggers the clean-up of expired reports.

### Objectives and Scope
- A report with incident type, photo and location can be submitted.
- Only moderated reports appear on the map.
- Each IP address can vote once per incident.
- Reports expire after 24 hours.
- Logs, error alarms, a cost estimate and a clean-up procedure exist.
- Out of scope: sign-in, an admin console, a mobile app, verifying that incidents are real, and blurring faces and licence plates.

### Benefits and Return on Investment
The solution brings incident information into one map with photos, locations and expiry times, and gives the team a base for practising event-driven serverless architecture. It is a learning project with **no revenue, and the team has not measured its benefits numerically**, so no break-even period is claimed. Demo-scale infrastructure is estimated at about USD 20 per month (see section 6).

### 3. Solution Architecture
The system is divided into edge delivery, API and logic, data, image upload and moderation, scheduled tasks and monitoring. The primary Region is Singapore (`ap-southeast-1`); the CloudFront web ACL has Global scope.

![Architecture diagram](/images/architecture.jpg)

*Figure 1: AWS architecture of the system.*

### AWS Services Used
- **Amazon CloudFront**: delivers the frontend and forwards `/api/*` to API Gateway.
- **AWS WAF**: a common rule set and two per-IP rate rules.
- **Amazon S3**: two private buckets for the frontend and the photos.
- **Amazon API Gateway**: a REST API with three routes.
- **AWS Lambda**: five functions (list, report, vote, moderation, clean-up).
- **Amazon DynamoDB**: on-demand `Incidents` and `Votes` tables.
- **Amazon Rekognition**: blocks inappropriate content and checks for incident-related labels.
- **Amazon Location Service**: map display and reverse geocoding.
- **Amazon SNS**: emails the moderator.
- **Amazon EventBridge Scheduler**: runs the clean-up function every 15 minutes.
- **Amazon CloudWatch**: logs, metrics and alarms.
- **AWS IAM and AWS Budgets**: permissions and cost alerts.

### Component Design
- **Web interface**: HTML, CSS, JavaScript and MapLibre GL JS; photos are resized and stripped of EXIF in the browser.
- **Report intake**: a Lambda validates data, looks up the address, stores a `PENDING` item and returns a presigned URL.
- **Moderation**: the S3 `ObjectCreated` event invokes a Lambda, which sets `APPROVED` or `REJECTED`.
- **Data storage**: an index on status and expiry serves visible incidents; photos are deleted after 10 days.
- **Voting**: the vote and counter are written in one transaction; only a salted hash of the IP is stored.
- **Access security**: Origin Access Control for S3, a secret header between CloudFront and API Gateway, and one role per Lambda.

### 4. Technical Implementation
**Implementation Phases**
1. **Research and architecture**: define the problem, choose services and draw the diagram.
2. **Development**: build the map interface and the five Lambda functions.
3. **Deployment and testing**: create the resources with the AWS CLI and test the live system (testing milestone 27 November 2026).
4. **Adjustment and optimisation**: fix presigned URL signing, add relevant-label filtering, review the architecture and build the AWS Pricing Calculator estimate (28 November 2026).

**Technical Requirements**
- **Frontend**: a browser with Canvas, geolocation and HTTPS support.
- **Backend**: Node.js 22.x on Lambda (arm64) with the AWS SDK for JavaScript v3.
- **Deployment**: an AWS account with MFA, AWS CLI v2 and permission to create the services above. See [Workshop 5.2](../5-workshop/5.2-prerequisites/).
- **Limits**: 3 MB per photo; the API is throttled to 20 requests per second with a burst of 40.

For the use of AI tools in the project, see [Workshop 5.1](../5-workshop/5.1-overview/).

### 5. Timeline & Milestones
**Project Timeline** — internship from 14 September to 14 December 2026. Weekly detail is in the [Worklog](../1-worklog/).

- **Month 1 (14 Sep – 13 Oct)**: AWS foundations, Cloud Practitioner practice, and IAM, VPC, compute, storage and database labs.
- **Month 2 (14 Oct – 13 Nov)**: scaling and monitoring, networking, automation, security, containers and CI/CD.
- **Month 3 (14 Nov – 14 Dec)**: serverless labs; the incident map project with AWS testing on 27 November; the remaining time is planned for improvements, documentation and the demo.
- **Post-launch (planned)**: per-type image filtering, sign-in and a moderation console.

### 6. Budget Estimation
See the [AWS Pricing Calculator estimate](https://calculator.aws/#/estimate?id=7b25fde59849c2a661d36cfa0a6e7b4e5edd3e83) (created 28 November 2026). Monthly assumptions: 1,000 photos, 100,000 map tiles and 100,000 API calls.

### Infrastructure Costs

| Service | USD per month |
| --- | --- |
| AWS WAF | 8.12 |
| Amazon Location Service (maps) | 4.00 |
| Amazon Rekognition | 2.60 |
| Amazon CloudWatch | 0.55 |
| Amazon API Gateway | 0.42 |
| Amazon DynamoDB | 0.30 |
| AWS Lambda | 0.19 |
| Amazon S3 | 0.05 |
| **Calculator total** | **16.23** |
| Stored ReverseGeocode (added manually) | ~4 |
| **Estimated total** | **~20.23** |

**Total**: about USD 20.23 per month, or about USD 243 for 12 months. There is no hardware cost.

The calculator shows USD 0.00 for stored ReverseGeocode, so that item is added manually and is not confirmed for Singapore. CloudFront, SNS, EventBridge Scheduler, tax and credits are not included. Detail and optimisation are in [Workshop 5.7](../5-workshop/5.7-cost-cleanup/).

### 7. Risk Assessment
#### Risk Matrix
- Image spam raising cost: high impact, medium probability.
- Wrong moderation (false accept or reject): high impact, high probability.
- Photos containing faces or plates: high impact, medium probability.
- Vote fraud by changing IP: medium impact, medium probability.
- Map API key misuse: medium impact, low probability.
- Repeated moderation processing failure: medium impact, low probability.

#### Mitigation Strategies
- Spam: WAF, throttling, image size limit and budget alerts.
- Moderation: adjustable label lists; the current limitation is that photos are not matched to each incident type.
- Privacy: EXIF removal and deletion after 10 days; there is no blurring yet.
- Voting: one vote per IP; later Amazon Cognito.
- API key: restricted actions, domain and lifetime.
- Processing failures: CloudWatch alarm; a dead-letter queue is still needed.

#### Contingency Plans
- Disable the CloudFront distribution to stop access during abuse.
- Hide a wrong report by changing its status in DynamoDB.
- Recreate resources with the attached deployment script (only dry-run so far; further verification needed).
- Remove all resources using the clean-up guide if cost exceeds what is acceptable.

### 8. Expected Outcomes
#### Technical Improvements
A working website covering report, moderation, display, voting and expiry, replacing scattered information sharing.

#### Long-term Value
The architecture and bilingual documentation can be reused for other community-submitted content. Next steps: sign-in, a moderation console, per-type image filtering, a dead-letter queue, infrastructure as code and CI/CD.
