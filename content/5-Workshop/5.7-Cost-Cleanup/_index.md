---
title: "Cost and Clean-up"
date: 2026-11-27
weight: 7
chapter: false
pre: " <b> 5.7. </b> "
---

### Monthly Assumptions
| Metric | Demo | Small scale |
| --- | --- | --- |
| Report photos | 1,000 | 10,000 |
| Map tile requests | 100,000 | 1,000,000 |
| API calls | 100,000 | 1,000,000 |

### Demo-scale estimate (USD per month)

**AWS Pricing Calculator link:** <https://calculator.aws/#/estimate?id=7b25fde59849c2a661d36cfa0a6e7b4e5edd3e83> (created 28 November 2026; the Calculator states the link expires after 1 year)

![AWS Pricing Calculator estimate](/images/pricing-calculator.png)

*Figure 4: Demo-scale estimate in the AWS Pricing Calculator.*

| Service | Monthly input | USD |
| --- | --- | --- |
| AWS WAF (us-east-1) | 1 web ACL, 2 rules, 1 managed rule group, 200,000 requests | 8.12 |
| Amazon Location: maps | 100,000 dynamic map tiles | 4.00 |
| Amazon Rekognition | 1,000 label + 1,000 moderation images | 2.60 |
| Amazon CloudWatch | 2 alarms, 0.5 GB logs | 0.55 |
| API Gateway (REST) | 100,000 requests | 0.42 |
| DynamoDB on-demand | 1 GB, 10,000 writes, 200,000 reads | 0.30 |
| AWS Lambda (Arm) | 104,000 requests, 500 ms, 256 MB, without Free Tier | 0.19 |
| Amazon S3 | 1 GB, 1,100 writes, 50,000 reads | 0.05 |
| **Calculator total** |  | **16.23** |
| Added manually: stored ReverseGeocode | 1,000 requests | ~4 |
| **Estimated total** |  | **~20.23** |

{{% notice warning %}}
The calculator accepts **Reverse Geocode - Stored** input but shows **0.00 USD** (tried with 1,000 and 100,000 requests). The ~USD 4 per 1,000 requests is added manually from an [AWS blog post](https://aws.amazon.com/blogs/media/localized-news-and-sports-using-amazon-location-service/) (US East price, old article) and is **not confirmed for Singapore**. The estimate **excludes CloudFront, SNS and EventBridge Scheduler**, as well as taxes and credits.
{{% /notice %}}

#### Small scale (manual figures, not in the Calculator link)

With 10,000 photos, 1 million map tiles and 1 million API calls, extrapolation gives about **USD 120–130 per month**: maps ~40, stored ReverseGeocode ~40, Rekognition ~26, WAF ~9, API Gateway ~4 and other services 2–10. These are not Calculator results.

### Cost Optimisation
- Resize photos to a 1600 px long edge, with a 3 MB limit.
- Call ReverseGeocode once per report.
- Call `DetectLabels` only after a photo passes content moderation.
- DynamoDB on-demand, TTL, S3 lifecycle, 14-day log retention.
- Remove WAF and other resources after the demo.

### Clean-up
Delete only this project's resources, in this order:
1. EventBridge schedule `map-cleanup`.
2. CloudFront: disable, wait until deployed, delete; then delete the OAC.
3. WAF web ACL.
4. REST API `map-api`.
5. The 5 Lambda functions.
6. Empty and delete both buckets (**all images are lost**).
7. Tables `Incidents` and `Votes` (**data is lost**).
8. SNS topic `map-moderation`.
9. API key `map-web`.
10. CloudWatch alarms and log groups.
11. The project's `map-*` IAM roles.

After 1–2 days, check **Billing → Bills** for all regions.
