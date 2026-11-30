---
title: "Worklog Week 6"
date: 2026-11-27
weight: 6
chapter: false
pre: " <b> 1.6. </b> "
---

### Week 6 objectives
* Develop practical AWS networking skills.
* Understand content delivery using Amazon CloudFront.
* Explore highly available application architectures.
* Practice connecting multiple VPC environments.
* Monitor network traffic using VPC Flow Logs.

### Tasks for the week
| Day | Task | Start date | Completion date | Reference |
| --- | --- | --- | --- | --- |
| Mon | **LAB: NETWORKING ON AWS WORKSHOP**<br>- Review VPC architecture.<br>- Explore network routing.<br>- Configure network components.<br>- Analyze network connectivity.<br>- Practice network troubleshooting. | 19/10/2026 | 19/10/2026 | [FCJ Lab 000092](https://000092.awsfcaj.com/) |
| Tue | **LAB: AMAZON CLOUDFRONT**<br>- Explore content delivery networks.<br>- Configure a CloudFront distribution.<br>- Configure an origin.<br>- Review caching behavior.<br>- Test content delivery. | 20/10/2026 | 20/10/2026 | [FCJ Lab 000094](https://000094.awsfcaj.com/) |
| Wed | **LAB: HIGHLY AVAILABLE WEB APPLICATIONS**<br>- Review multi-AZ architecture.<br>- Explore load balancing.<br>- Configure application infrastructure.<br>- Review fault tolerance and scalability.<br>- Test application availability. | 21/10/2026 | 21/10/2026 | [FCJ Lab 000101](https://000101.awsfcaj.com/) |
| Thu | **LAB: VPC PEERING**<br>- Prepare multiple VPC environments.<br>- Configure a VPC peering connection.<br>- Update routing configurations.<br>- Configure network access rules.<br>- Test connectivity between VPCs. | 22/10/2026 | 22/10/2026 | [FCJ Lab 000019](https://000019.awsfcaj.com/) |
| Fri | **LAB: VPC FLOW LOGS**<br>- Configure VPC Flow Logs.<br>- Capture network traffic metadata.<br>- Explore log destinations.<br>- Analyze accepted and rejected traffic.<br>- Review troubleshooting techniques. | 23/10/2026 | 23/10/2026 | [FCJ Lab 000074](https://000074.awsfcaj.com/) |

### Week 6 achievements
* **Network connectivity**
    * Reviewed routing and subnet configuration as a connected system rather than isolated console settings.
    * Practiced VPC peering configuration and examined the need for routes in both directions and suitable security rules.
    * Recognized that overlapping address ranges and non-transitive peering constrain network design.
* **Content delivery and availability**
    * Explored CloudFront origins, cache behavior and the distinction between origin requests and cached responses.
    * Related cache configuration to application freshness and origin workload, including why changed content may not appear immediately.
    * Reviewed multi-AZ application architecture and the role of load balancing and health checks in distributing traffic.
* **Network observation**
    * Worked with VPC Flow Logs and examined accepted and rejected traffic metadata.
    * Learned to use traffic records alongside route tables and security rules when investigating connectivity, while recognizing that flow logs do not expose application payloads.
* **Reflection and limitations**
    * A configured peering connection or distribution is not proof that the complete traffic path works.
    * Independent fault isolation, controlled availability testing and measured content-delivery performance remained follow-up goals.
