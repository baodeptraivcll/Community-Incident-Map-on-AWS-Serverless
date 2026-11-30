---
title: "Worklog Week 11"
date: 2026-11-27
weight: 11
chapter: false
pre: " <b> 1.11. </b> "
---

### Week 11 objectives
* Explore asynchronous application processing.
* Understand CI/CD for serverless applications.
* Develop application monitoring skills.
* Explore GraphQL APIs using AWS AppSync.
* Understand workflow orchestration using AWS Step Functions.
* Apply the knowledge acquired during the internship to a serverless traffic incident reporting map, including deployment, testing, security and troubleshooting.

### Tasks for the week
| Day | Task | Start date | Completion date | Reference |
| --- | --- | --- | --- | --- |
| Mon | **LAB: EVENT PROCESSING WITH SQS AND SNS**<br>- Explore asynchronous messaging.<br>- Configure Amazon SQS queues.<br>- Configure Amazon SNS topics.<br>- Integrate event-driven components.<br>- Test message processing. | 23/11/2026 | 23/11/2026 | [FCJ Lab 000083](https://000083.awsfcaj.com/) |
| Tue | **LAB: CI/CD FOR SERVERLESS APPLICATIONS**<br>- Review serverless deployment workflows.<br>- Configure automated delivery processes.<br>- Explore application build stages.<br>- Execute a serverless deployment pipeline.<br>- Review deployment results. | 24/11/2026 | 24/11/2026 | [FCJ Lab 000084](https://000084.awsfcaj.com/) |
| Wed | **LAB: MONITORING SERVERLESS APPLICATIONS**<br>- Explore serverless monitoring tools.<br>- Review Lambda execution metrics.<br>- Analyze application logs.<br>- Explore performance monitoring.<br>- Practice identifying operational problems. | 25/11/2026 | 25/11/2026 | [FCJ Lab 000085](https://000085.awsfcaj.com/) |
| Thu | **LAB: AWS APPSYNC**<br>- Understand GraphQL API concepts.<br>- Explore AppSync configuration.<br>- Define application data schemas.<br>- Review data source integration.<br>- Test GraphQL operations. | 26/11/2026 | 26/11/2026 | [FCJ Lab 000086](https://000086.awsfcaj.com/) |
| Fri | **LAB: AWS STEP FUNCTIONS**<br>- Understand workflow orchestration.<br>- Explore state machine definitions.<br>- Integrate AWS service operations.<br>- Execute application workflows.<br>- Review workflow execution results. | 27/11/2026 | 27/11/2026 | [FCJ Lab 000047](https://000047.awsfcaj.com/) |
| Fri | **Additional project work: Serverless Traffic Incident Reporting Map**<br>- Design and refine the AWS architecture.<br>- Develop the map frontend and five Lambda functions.<br>- Integrate image uploads, moderation, voting and incident expiration.<br>- Deploy and test the prototype on AWS.<br>- Document defects, fixes and remaining limitations. | 27/11/2026 | 27/11/2026 | [Workshop](../../5-workshop/) |

The project date records the documented AWS testing milestone, not the start of all development. It overlaps an existing working day and does not increase the total. For the use of AI tools in the project, see [Workshop 5.1](../../5-workshop/5.1-overview/).

### Week 11 achievements
* Learned to distinguish queued message processing with SQS from notification distribution with SNS.
* Explored automated delivery workflows for serverless applications.
* Practiced reviewing Lambda metrics and application logs for operational troubleshooting.
* Connecting lab concepts to a project:
    * SQS for queued work, SNS for notifications and Step Functions for workflow coordination.
    * Lambda logs and metrics for observing asynchronous execution.
    * AppSync schemas and data source integration as an alternative API approach.
* Applied the learning to a working prototype of a traffic incident reporting map. The project helped connect services that had previously been studied separately.
    * Hosted the frontend in private Amazon S3 behind CloudFront with Origin Access Control, and used Amazon Location Service for map display and reverse geocoding.
    * Implemented five Lambda functions for listing incidents, submitting reports, voting, moderating uploaded images and expiring old reports. Used API Gateway and DynamoDB tables for incidents and votes.
    * Used presigned URLs for direct browser uploads, S3 event notifications and Rekognition for moderation, SNS for notifications, and EventBridge Scheduler for the cleanup design.
* Revised the architecture after identifying incorrect service connections, including the moderation Lambda notification path to SNS and cleanup access to DynamoDB.
* Tested the prototype on AWS on November 27:
    * Opened the Ho Chi Minh City map through CloudFront and submitted a test image. An address was returned, although its accuracy was not verified.
    * Confirmed that a second vote was rejected with HTTP 409 and that a manually invoked cleanup function expired one report.
    * Confirmed that direct S3 access and API requests without the required secret header returned HTTP 403. An empty report request returned HTTP 400.
* Encountered difficulties with presigned upload configuration. Inspection of signed headers revealed that the content type was not signed; the implementation was updated to include it and to avoid unnecessary SDK-generated checksums that could interfere with browser uploads.
* The first moderation approach was insufficient: a keyboard photo was approved because the filter only checked inappropriate content. Added Rekognition label detection and confirmed that the keyboard and a text-only image were subsequently rejected.
* A remaining failure was identified when a person in a car was submitted as a flood incident and still passed moderation. This showed that detecting relevant objects does not establish whether the reported incident type is correct or whether an incident is genuine.
* Reviewed the prototype against operational, security, reliability, performance and cost considerations. Mobile camera and GPS behavior, load testing, WAF rate limits, notification delivery and automatic scheduled execution still needed verification. Authentication, per-type moderation, dead-letter queues and automated deployment remained future improvements.
* Encountered an unexpected AWS Directory Service charge of approximately $50 on November 26. Deleted the service and identified billing monitoring and resource cleanup as important operational responsibilities. The final billing outcome was not confirmed.
