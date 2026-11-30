---
title: "Worklog Week 8"
date: 2026-11-27
weight: 8
chapter: false
pre: " <b> 1.8. </b> "
---

### Week 8 objectives
* Understand advanced AWS access control.
* Explore private connectivity to Amazon S3.
* Learn encryption and cryptographic key management.
* Understand secure application credential management.
* Explore web application protection.

### Tasks for the week
| Day | Task | Start date | Completion date | Reference |
| --- | --- | --- | --- | --- |
| Mon | **LAB: IAM POLICIES AND CONDITIONS**<br>- Review IAM policy structure.<br>- Explore policy statements and conditions.<br>- Configure conditional permissions.<br>- Test permitted and denied operations.<br>- Review least-privilege access control. | 02/11/2026 | 02/11/2026 | [FCJ Lab 000044](https://000044.awsfcaj.com/) |
| Tue | **LAB: PRIVATE S3 ACCESS WITH VPC ENDPOINTS**<br>- Review private AWS service connectivity.<br>- Configure an S3 VPC endpoint.<br>- Review endpoint policies.<br>- Test private access to Amazon S3.<br>- Understand network security benefits. | 03/11/2026 | 03/11/2026 | [FCJ Lab 000111](https://000111.awsfcaj.com/) |
| Wed | **LAB: AWS KEY MANAGEMENT SERVICE**<br>- Explore AWS KMS.<br>- Create and configure encryption keys.<br>- Review key access policies.<br>- Explore encryption and decryption.<br>- Understand key lifecycle management. | 04/11/2026 | 04/11/2026 | [FCJ Lab 000033](https://000033.awsfcaj.com/) |
| Thu | **LAB: AWS SECRETS MANAGER**<br>- Create and store a secret.<br>- Configure secret access permissions.<br>- Retrieve secrets securely.<br>- Explore secret rotation concepts.<br>- Review secure credential management. | 05/11/2026 | 05/11/2026 | [FCJ Lab 000096](https://000096.awsfcaj.com/) |
| Fri | **LAB: AWS WEB APPLICATION FIREWALL**<br>- Explore AWS WAF.<br>- Configure a Web ACL.<br>- Review web application security rules.<br>- Associate protection with supported resources.<br>- Observe web request filtering. | 06/11/2026 | 06/11/2026 | [FCJ Lab 000026](https://000026.awsfcaj.com/) |

### Week 8 achievements
* **Identity and network protection**
    * Explored IAM policy conditions and their role in restricting operations beyond basic action and resource matching.
    * Reviewed permitted and denied access scenarios as complementary checks of a permission design.
    * Worked with S3 VPC endpoint concepts and distinguished private network connectivity from authorization to access a bucket.
* **Encryption and secret management**
    * Explored KMS key creation, key policies and encryption/decryption permissions.
    * Recognized that encryption does not replace access control and that key permissions must be considered separately from data permissions.
    * Worked through Secrets Manager storage and retrieval concepts and related them to avoiding credentials embedded in source code.
    * Reviewed rotation as an operational process that also requires applications to handle updated credentials.
* **Application protection**
    * Explored WAF web ACLs and rules for filtering application requests; distinguished request filtering from user authentication and network-level controls.
* **Reflection and limitations**
    * Security configuration requires negative tests as well as successful requests. A working application alone does not demonstrate least privilege.
    * Further practice with policy interactions, denied requests and rule tuning remained necessary before claiming a comprehensive security validation.
