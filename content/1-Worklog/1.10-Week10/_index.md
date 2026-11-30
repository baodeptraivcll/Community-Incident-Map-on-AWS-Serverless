---
title: "Worklog Week 10"
date: 2026-11-27
weight: 10
chapter: false
pre: " <b> 1.10. </b> "
---

### Week 10 objectives
* Understand serverless application architecture.
* Develop backend services using Lambda, S3, and DynamoDB.
* Explore frontend integration with serverless APIs.
* Automate serverless infrastructure deployment.
* Implement application authentication and secure connectivity.

### Tasks for the week
| Day | Task | Start date | Completion date | Reference |
| --- | --- | --- | --- | --- |
| Mon | **LAB: SERVERLESS BACKEND DEVELOPMENT**<br>- Explore serverless backend architecture.<br>- Configure AWS Lambda functions.<br>- Integrate Amazon S3 and DynamoDB.<br>- Configure application permissions.<br>- Test backend functionality. | 16/11/2026 | 16/11/2026 | [FCJ Lab 000078](https://000078.awsfcaj.com/) |
| Tue | **LAB: FRONTEND FOR SERVERLESS APIS**<br>- Explore frontend application architecture.<br>- Connect frontend components to backend APIs.<br>- Configure application endpoints.<br>- Test frontend and backend communication.<br>- Review application integration. | 17/11/2026 | 17/11/2026 | [FCJ Lab 000079](https://000079.awsfcaj.com/) |
| Wed | **LAB: AWS SERVERLESS APPLICATION MODEL**<br>- Explore AWS SAM templates.<br>- Define serverless application resources.<br>- Configure deployment parameters.<br>- Deploy serverless infrastructure.<br>- Review deployed resources. | 18/11/2026 | 18/11/2026 | [FCJ Lab 000080](https://000080.awsfcaj.com/) |
| Thu | **LAB: AMAZON COGNITO**<br>- Explore application authentication.<br>- Configure Cognito user pools.<br>- Review user registration and sign-in.<br>- Integrate application authentication.<br>- Test authenticated access. | 19/11/2026 | 19/11/2026 | [FCJ Lab 000081](https://000081.awsfcaj.com/) |
| Fri | **LAB: CUSTOM DOMAINS AND SSL**<br>- Explore custom domain configuration.<br>- Review SSL/TLS certificates.<br>- Configure application domain settings.<br>- Review secure HTTPS connectivity.<br>- Test application accessibility. | 20/11/2026 | 20/11/2026 | [FCJ Lab 000082](https://000082.awsfcaj.com/) |

### Week 10 achievements
* **Serverless backend integration**
    * Explored Lambda, S3 and DynamoDB as complementary components for application logic, object storage and structured data.
    * Related execution roles to the specific operations required by a backend function and recognized the need to validate application inputs.
    * Practiced thinking through the request path from an API endpoint to backend processing and data persistence.
* **Frontend and authentication**
    * Worked through frontend-to-API integration and examined endpoint configuration and response handling.
    * Recognized cross-origin settings as a potential source of browser integration problems, distinct from backend execution errors.
    * Explored Cognito user pools, registration and sign-in, distinguishing authentication from authorization to perform an application action.
* **Deployment and HTTPS**
    * Reviewed SAM templates and deployment parameters as a way to describe related serverless resources together.
    * Explored custom domains and TLS certificate configuration, distinguishing DNS resolution from HTTPS validation.
* **Reflection and application**
    * The integration exercises provided a foundation for designing a complete serverless application rather than studying each service separately.
    * End-to-end testing, rejected authentication requests, error handling and independent deployment remained areas for further improvement; the worklog does not establish specific integration failures.
