---
title: "Worklog Week 4"
date: 2026-11-27
weight: 4
chapter: false
pre: " <b> 1.4. </b> "
---

### Week 4 objectives
* Deploy and configure Amazon EC2 instances.
* Understand IAM roles for compute resources.
* Practice command-line management of AWS services.
* Deploy a static website using Amazon S3.
* Configure managed relational databases.

### Tasks for the week
| Day | Task | Start date | Completion date | Reference |
| --- | --- | --- | --- | --- |
| Mon | **LAB: AMAZON EC2**<br>- Launch an EC2 instance.<br>- Select an AMI and instance type.<br>- Configure instance networking.<br>- Configure security groups.<br>- Connect to and manage the instance.<br>- Review instance lifecycle operations. | 05/10/2026 | 05/10/2026 | [FCJ Lab 000004](https://000004.awsfcaj.com/) |
| Tue | **LAB: IAM ROLES FOR EC2**<br>- Create an IAM role.<br>- Configure permissions for EC2.<br>- Associate a role with an instance.<br>- Access resources using temporary credentials.<br>- Review secure credential management. | 06/10/2026 | 06/10/2026 | [FCJ Lab 000048](https://000048.awsfcaj.com/) |
| Wed | **LAB: AWS CLI**<br>- Configure the AWS CLI environment.<br>- Review AWS authentication methods.<br>- Execute resource management commands.<br>- Retrieve AWS resource information.<br>- Practice command-line administration. | 07/10/2026 | 07/10/2026 | [FCJ Lab 000011](https://000011.awsfcaj.com/) |
| Thu | **LAB: STATIC WEBSITE HOSTING WITH AMAZON S3**<br>- Create an S3 bucket.<br>- Upload website resources.<br>- Configure static website hosting.<br>- Review bucket access permissions.<br>- Test website accessibility. | 08/10/2026 | 08/10/2026 | [FCJ Lab 000057](https://000057.awsfcaj.com/) |
| Fri | **LAB: AMAZON RDS**<br>- Explore relational database engines.<br>- Provision an RDS database.<br>- Configure database networking.<br>- Configure database access permissions.<br>- Test database connectivity. | 09/10/2026 | 09/10/2026 | [FCJ Lab 000005](https://000005.awsfcaj.com/) |

### Week 4 achievements
* **EC2 and identity**
    * Practiced choosing an AMI, instance type and network configuration appropriate for an EC2 workload.
    * Related connection requirements to security group rules, instance addressing and the selected access method.
    * Explored instance lifecycle operations and the importance of checking which resources remain billable after an exercise.
    * Learned how an EC2 IAM role supplies temporary credentials instead of storing long-lived access keys in application code.
* **Command-line administration**
    * Practiced using the AWS CLI to inspect and manage resources, relating command parameters to console settings.
    * Recognized the importance of checking the active identity and Region before running resource-changing commands.
* **Storage and database deployment**
    * Worked through S3 static website configuration, including object uploads and access permissions.
    * Distinguished a website endpoint from private object access and recognized that public access should be an intentional design choice.
    * Explored RDS engine selection, database networking and connectivity requirements.
* **Reflection and troubleshooting**
    * A resource being created successfully does not establish that an application can access it. Network paths, credentials and permissions must also be checked.
    * Further independent troubleshooting and cleanup practice remained necessary; the available worklog does not record specific connection failures or measured deployment times.
