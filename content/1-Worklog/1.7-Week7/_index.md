---
title: "Worklog Week 7"
date: 2026-11-27
weight: 7
chapter: false
pre: " <b> 1.7. </b> "
---

### Week 7 objectives
* Explore infrastructure automation using AWS Lambda.
* Understand resource tagging and organization.
* Practice operational management using Systems Manager.
* Explore secure remote access using Session Manager.
* Learn Infrastructure as Code with CloudFormation.

### Tasks for the week
| Day | Task | Start date | Completion date | Reference |
| --- | --- | --- | --- | --- |
| Mon | **LAB: SERVERLESS AUTOMATION WITH AWS LAMBDA**<br>- Create a Lambda function.<br>- Configure execution permissions.<br>- Explore event-based execution.<br>- Test function behavior.<br>- Review execution logs. | 26/10/2026 | 26/10/2026 | [FCJ Lab 000022](https://000022.awsfcaj.com/) |
| Tue | **LAB: TAGS AND RESOURCE GROUPS**<br>- Understand AWS resource tagging.<br>- Assign tags to AWS resources.<br>- Configure resource groups.<br>- Organize resources by workload.<br>- Review resource governance. | 27/10/2026 | 27/10/2026 | [FCJ Lab 000027](https://000027.awsfcaj.com/) |
| Wed | **LAB: AWS SYSTEMS MANAGER**<br>- Explore Systems Manager capabilities.<br>- Prepare managed instances.<br>- Review operational management features.<br>- Practice centralized resource administration.<br>- Explore operational automation. | 28/10/2026 | 28/10/2026 | [FCJ Lab 000031](https://000031.awsfcaj.com/) |
| Thu | **LAB: SYSTEMS MANAGER SESSION MANAGER**<br>- Configure required IAM permissions.<br>- Prepare managed compute instances.<br>- Establish a Session Manager connection.<br>- Practice remote instance administration.<br>- Review secure remote access. | 29/10/2026 | 29/10/2026 | [FCJ Lab 000058](https://000058.awsfcaj.com/) |
| Fri | **LAB: AWS CLOUDFORMATION**<br>- Understand Infrastructure as Code.<br>- Explore CloudFormation templates.<br>- Create a CloudFormation stack.<br>- Review stack resources and events.<br>- Practice infrastructure lifecycle management. | 30/10/2026 | 30/10/2026 | [FCJ Lab 000037](https://000037.awsfcaj.com/) |

### Week 7 achievements
* **Automation with Lambda**
    * Explored event-driven execution and the relationship between function code, execution roles and triggering events.
    * Reviewed execution logs as a means of distinguishing application behavior from permission or configuration issues.
* **Resource organization and operations**
    * Practiced using tags and resource groups to organize resources by workload and purpose.
    * Recognized how consistent tagging can support ownership tracking and cost investigation.
    * Explored Systems Manager managed instances and the prerequisites for centralized administration.
    * Related Session Manager to secure remote access without routinely exposing inbound SSH ports, while recognizing the need for appropriate IAM permissions and connectivity.
* **Infrastructure as Code**
    * Worked with CloudFormation templates and stacks to understand resource definitions and dependencies.
    * Reviewed stack events as evidence for investigating deployment progress and errors.
    * Recognized that repeatable infrastructure definitions make configuration easier to review but do not eliminate deployment failures.
* **Reflection and limitations**
    * The next step was to become less dependent on guided instructions and practice diagnosing failed stack operations and recovering safely. No specific failed deployment is recorded.
