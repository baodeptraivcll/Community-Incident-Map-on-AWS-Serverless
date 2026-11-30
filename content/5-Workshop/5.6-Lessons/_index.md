---
title: "Issues, Review and Future Work"
date: 2026-11-27
weight: 6
chapter: false
pre: " <b> 5.6. </b> "
---

### Issues and Fixes
| Issue | Fix |
| --- | --- |
| The presigned URL did not sign the content type | Found by inspecting signed headers; added `signableHeaders` |
| Risk of the SDK adding a checksum that breaks browser uploads | Set `requestChecksumCalculation: 'WHEN_REQUIRED'` |
| A keyboard photo was approved | The filter only blocked inappropriate content; added `DetectLabels` |
| A car photo passes as "Flood" | **Not fixed.** Needs per-type label matching or a vision model |

### AWS Well-Architected Review
| Pillar | Done | Missing |
| --- | --- | --- |
| Operational excellence | Logs, 2 alarms, deployment and clean-up docs | Infrastructure as code, CI/CD, tracing |
| Security | Private S3, OAC, one role per Lambda, WAF, EXIF removal, MFA | Sign-in, a dedicated secret store, face blurring. API Gateway still has a public endpoint protected only by the secret header |
| Reliability | Managed services, conditional writes, transactions | Dead-letter queue for moderation, backups and PITR. A report whose moderation fails can stay `PENDING` until it expires |
| Performance | CDN, client-side compression, GSI queries | Spatial index: the map bounds are filtered inside Lambda, with at most 300 items and a page limit. The demo account allows 10 concurrent Lambda executions |
| Cost | Serverless, on-demand, lifecycle, TTL, 14-day logs | Measured actual cost; WAF is a notable fixed cost at low use |

### Limitations
One vote per IP means users on a shared network share a vote, and changing networks allows another. Rekognition does not verify that an incident is real.

### Future Work
Per-type filtering, Amazon Cognito, a moderation console, SQS with a dead-letter queue, a geohash index, CDK and CI/CD.
