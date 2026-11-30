---
title: "Testing and Monitoring"
date: 2026-11-27
weight: 5
chapter: false
pre: " <b> 5.5. </b> "
---

### Tests on Real AWS (27 November 2026)
| Scenario | Result |
| --- | --- |
| Open the site through CloudFront | The Ho Chi Minh City map is shown |
| Submit a generated image (before the relevance filter was added) | Uploaded and approved; an address was returned (accuracy not verified) |
| Vote twice | First `200`, second `409` |
| Force a report to expire and invoke the Clean-up Lambda | `{"expired":1}` |
| Direct S3 access | `403` |
| Call API Gateway directly without the secret header | `403` |
| `POST /api/reports` with empty data | `400`, invalid incident type |
| Re-run the keyboard photo through the new filter | `REJECTED` (Computer Keyboard...) |
| Re-run the text-only image | `REJECTED` (City, Text, Logo...) |
| SNS email for a rejected report | Received, with incident ID, status, reason and image path |
| A person in a car, submitted as "Flood" | **Failed:** still `APPROVED` because of Vehicle and Car labels |

Moderation log format (shortened):

```json
{"incidentId":"<id>","status":"APPROVED","reasons":[]}
```

### Console Measurements (map-moderation)

| Metric over one week (viewed 30 November 2026) | Value |
| --- | --- |
| Invocations | 6 |
| Duration min / average / max | 715 / 1,182 / 1,672 ms |
| Errors / Throttles | 0 / 0 |
| Success rate | 100% |
| Log outcomes | 3 `APPROVED`, 3 `REJECTED` |

"Success" means the function ran without errors, not that each moderation decision was correct. The sample is only 6 test runs, including runs before the relevance filter was added. DynamoDB states can differ from the log because one report was hidden manually and one expired.

### Local Tests with Mocked AWS
Invalid input, bounding-box filtering, spoofed `X-Forwarded-For`, duplicate votes, blocked labels, off-topic images and clean-up all passed. The UI was tested against a mock server, including HTML in a description being shown as plain text.

### Not Yet Tested
- Real incident photos with the new filter.
- Inappropriate images on real AWS.
- WAF limits and throttling under bursts; load testing.
- GPS and camera on a phone.
- CloudWatch alarms firing on errors and the automatic schedule.

### How to Check

```powershell
curl.exe -i https://CF_DOMAIN/api/incidents
```

```powershell
aws logs tail /aws/lambda/map-moderation --since 1h --profile map --region ap-southeast-1
```

In CloudWatch, watch Lambda `Invocations`, `Errors`, `Duration`, `Throttles` and API `4XXError`, `5XXError`, `Latency`.

![Moderation log showing both APPROVED and REJECTED](/images/console/22-moderation-log.png)

*Figure 26: Moderation log showing both APPROVED and REJECTED.*

![map-moderation metrics over one week](/images/console/23-lambda-metrics.png)

*Figure 27: map-moderation metrics over one week.*

![Report states in DynamoDB (address, coordinates and description hidden)](/images/console/24-dynamodb-items.png)

*Figure 28: Report states in DynamoDB (address, coordinates and description hidden).*

![SNS emails for rejected reports, received on 27 November 2026 (account ID hidden)](/images/console/25-sns-rejected-email.png)

*Figure 29: SNS emails for rejected reports, received on 27 November 2026 (account ID hidden).*
