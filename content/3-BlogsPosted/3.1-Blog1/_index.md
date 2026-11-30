---
title: "Blog 1"
date: 2026-11-27
weight: 1
chapter: false
pre: " <b> 3.1. </b> "
---

# GUARDDUTY AND DETECTIVE: WHAT IS THE DIFFERENCE?

![Blog 1 cover image: GuardDuty vs. Detective](/images/blogs/blog1-guardduty-detective.png)

These two services are often confused because both belong to AWS threat detection and investigation, but they do different jobs: **one detects, the other investigates**.

### 1. Amazon GuardDuty: the Gatekeeper
Amazon GuardDuty is a continuous threat detection service. It monitors your AWS environment and raises an alert when it sees suspicious behaviour.

* Analyses CloudTrail, VPC Flow Logs, DNS logs and other sources.
* Uses threat intelligence and machine learning to spot anomalies.
* Produces findings (alerts) with a severity level.
* Works once enabled, with no agent to install and no architecture change.

*Example:* GuardDuty reports that an EC2 instance is talking to an IP address on a malicious list, or that an access key is being used from an unusual country.

### 2. Amazon Detective: the Investigator
Amazon Detective takes that alert and helps you dig in to understand the whole story.

* Automatically links data from CloudTrail, VPC Flow Logs and GuardDuty findings.
* Builds relationship graphs of accounts, IP addresses and resources over time.
* Helps determine the scope of impact and the root cause.

*Example:* After a GuardDuty alert, you open Detective to see which APIs that access key called, from which IP addresses, and which other resources it touched.

### 3. Quick Comparison
| Aspect | Amazon GuardDuty | Amazon Detective |
| --- | --- | --- |
| Role | Detect threats | Investigate and find the root cause |
| Question answered | "Is something suspicious happening?" | "What is it, where did it start, how far did it reach?" |
| Output | Findings (alerts) | Graphs and activity timelines |
| When used | Runs continuously, 24/7 | After an alert or a suspicion |

### 4. How They Fit Together
Detective does not replace GuardDuty; it comes after it. A common workflow:

1. GuardDuty detects unusual behaviour and creates a finding.
2. You open the finding and pivot to Detective to see the context.
3. Based on the investigation, you respond to the incident (revoke the key, isolate the instance, and so on).

**Note:** The two services work well together because GuardDuty findings are a source of information for investigations in Detective. Before enabling Detective, review the AWS recommendation about using the same administrator account as GuardDuty so that moving between the two is smooth.

### 5. Remember
* **GuardDuty is detection:** "Something is wrong!"
* **Detective is investigation:** "How is it wrong, and why?"

Think of a security camera and a detective: the camera spots a stranger, and the detective reviews the footage to find out who they are and what they did.

### References
* [Amazon GuardDuty User Guide](https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html)
* [Amazon Detective User Guide](https://docs.aws.amazon.com/detective/latest/userguide/what-is-detective.html)
* [Prerequisites to enable Detective](https://docs.aws.amazon.com/detective/latest/userguide/detective-prerequisites.html)
* [Recommendations to enable Detective](https://docs.aws.amazon.com/detective/latest/userguide/detective-recommendations.html)

**Published link:** <https://www.facebook.com/share/p/19uLqWrtN4/>
