---
title: "Worklog Week 9"
date: 2026-11-27
weight: 9
chapter: false
pre: " <b> 1.9. </b> "
---

### Week 9 objectives
* Understand Docker and containerization.
* Practice container orchestration using Amazon ECS.
* Explore serverless container deployment.
* Learn Infrastructure as Code using AWS CDK.
* Develop foundational CI/CD skills.

### Tasks for the week
| Day | Task | Start date | Completion date | Reference |
| --- | --- | --- | --- | --- |
| Mon | **LAB: CONTAINERIZATION WITH DOCKER**<br>- Understand container architecture.<br>- Explore Docker images and containers.<br>- Build a container image.<br>- Run and manage containers.<br>- Review container networking. | 09/11/2026 | 09/11/2026 | [FCJ Lab 000015](https://000015.awsfcaj.com/) |
| Tue | **LAB: AMAZON ECS**<br>- Explore ECS architecture.<br>- Configure an ECS cluster.<br>- Review task definitions.<br>- Deploy containerized workloads.<br>- Explore container service management. | 10/11/2026 | 10/11/2026 | [FCJ Lab 000016](https://000016.awsfcaj.com/) |
| Wed | **LAB: AMAZON ECS AND AWS FARGATE**<br>- Understand serverless container infrastructure.<br>- Configure ECS task definitions.<br>- Deploy workloads using Fargate.<br>- Configure networking and permissions.<br>- Review container monitoring. | 11/11/2026 | 11/11/2026 | [FCJ Lab 000067](https://000067.awsfcaj.com/) |
| Thu | **LAB: AWS CLOUD DEVELOPMENT KIT**<br>- Explore AWS CDK concepts.<br>- Understand constructs and stacks.<br>- Define infrastructure using programming languages.<br>- Synthesize infrastructure templates.<br>- Practice infrastructure deployment. | 12/11/2026 | 12/11/2026 | [FCJ Lab 000038](https://000038.awsfcaj.com/) |
| Fri | **LAB: AWS CODEPIPELINE**<br>- Understand CI/CD workflows.<br>- Configure pipeline stages.<br>- Explore source, build, and deployment processes.<br>- Execute an application delivery pipeline.<br>- Review deployment results. | 13/11/2026 | 13/11/2026 | [FCJ Lab 000017](https://000017.awsfcaj.com/) |

### Week 9 achievements
* **Container development**
    * Practiced building Docker images and running containers, distinguishing a reusable image from its running instance.
    * Reviewed container networking and the importance of application ports and runtime configuration.
* **ECS and Fargate**
    * Related ECS clusters, task definitions, tasks and services to the deployment and maintenance of containerized applications.
    * Explored Fargate as a managed compute option that reduces host administration without removing responsibility for networking and permissions.
    * Reviewed the role of container logs and task status when investigating application startup or service availability.
* **Infrastructure and delivery automation**
    * Explored CDK constructs and stacks and the synthesis of infrastructure templates from code.
    * Related CDK deployment to the underlying CloudFormation lifecycle.
    * Reviewed CodePipeline stages and the separation of source, build and deployment responsibilities.
* **Reflection and limitations**
    * A locally running container is not sufficient evidence that an application is deployable on AWS; execution permissions, configuration and network access may differ.
    * Independent diagnosis of failed tasks, pipeline stages and rollback behavior remained practice goals. Production deployment reliability was not measured.
