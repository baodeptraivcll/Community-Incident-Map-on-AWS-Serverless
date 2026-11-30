---
title: "Worklog Week 5"
date: 2026-11-27
weight: 5
chapter: false
pre: " <b> 1.5. </b> "
---

### Week 5 objectives
* Understand automatic scaling and application availability.
* Monitor AWS infrastructure using Amazon CloudWatch.
* Explore DNS management with Amazon Route 53.
* Practice NoSQL database operations.
* Understand application caching.

### Tasks for the week
| Day | Task | Start date | Completion date | Reference |
| --- | --- | --- | --- | --- |
| Mon | **LAB: EC2 AUTO SCALING**<br>- Configure an EC2 launch template.<br>- Create an Auto Scaling group.<br>- Configure capacity settings.<br>- Review scaling policies.<br>- Observe automatic scaling behavior. | 12/10/2026 | 12/10/2026 | [FCJ Lab 000006](https://000006.awsfcaj.com/) |
| Tue | **LAB: AMAZON CLOUDWATCH**<br>- Explore CloudWatch metrics.<br>- Monitor AWS resources.<br>- Configure CloudWatch alarms.<br>- Explore monitoring dashboards.<br>- Review operational monitoring practices. | 13/10/2026 | 13/10/2026 | [FCJ Lab 000008](https://000008.awsfcaj.com/) |
| Wed | **LAB: AMAZON ROUTE 53**<br>- Understand DNS resolution.<br>- Explore Route 53 resources.<br>- Review hosted zones and DNS records.<br>- Study hybrid DNS resolution.<br>- Test DNS connectivity. | 14/10/2026 | 14/10/2026 | [FCJ Lab 000010](https://000010.awsfcaj.com/) |
| Thu | **LAB: AMAZON DYNAMODB**<br>- Create a DynamoDB table.<br>- Understand partition and sort keys.<br>- Perform basic data operations.<br>- Explore queries and scans.<br>- Review NoSQL database design. | 15/10/2026 | 15/10/2026 | [FCJ Lab 000060](https://000060.awsfcaj.com/) |
| Fri | **LAB: AMAZON ELASTICACHE**<br>- Understand in-memory caching.<br>- Explore ElastiCache configuration.<br>- Configure cache connectivity.<br>- Practice basic cache operations.<br>- Review application performance optimization. | 16/10/2026 | 16/10/2026 | [FCJ Lab 000061](https://000061.awsfcaj.com/) |

### Week 5 achievements
* **Scalability and monitoring**
    * Connected EC2 launch templates to Auto Scaling groups and understood the roles of minimum, desired and maximum capacity.
    * Reviewed how scaling policies respond to workload metrics rather than simply adding instances at random.
    * Explored CloudWatch metrics, alarms and dashboards as tools for observing infrastructure behavior and identifying abnormal conditions.
* **DNS and data access**
    * Worked with Route 53 hosted zones and DNS records, distinguishing name resolution from application availability.
    * Practiced DynamoDB key-based operations and related partition and sort keys to application access patterns.
    * Compared Query and Scan in terms of the data examined, recognizing the importance of designing keys before building an application.
* **Caching and performance**
    * Explored ElastiCache as a way to reduce repeated backend work and considered cache misses, expiration and stale data.
    * Recognized that adding a cache introduces additional operational and consistency considerations.
* **Reflection and limitations**
    * The labs established configuration knowledge but did not provide evidence of production-scale performance improvements.
    * Load testing, alarm threshold selection and measurement of cache effectiveness remained areas for improvement.
