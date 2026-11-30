---
title: "Worklog Tuần 9"
date: 2026-11-27
weight: 9
chapter: false
pre: " <b> 1.9. </b> "
---

### Mục tiêu tuần 9
* Hiểu Docker và container hoá.
* Thực hành điều phối container bằng Amazon ECS.
* Tìm hiểu triển khai container serverless.
* Học Infrastructure as Code bằng AWS CDK.
* Phát triển kỹ năng CI/CD cơ bản.

### Công việc trong tuần
| Thứ | Công việc | Ngày bắt đầu | Ngày hoàn thành | Tài liệu tham khảo |
| --- | --- | --- | --- | --- |
| 2 | **Lab: Container hoá với Docker**<br>- Hiểu kiến trúc container.<br>- Tìm hiểu Docker image và container.<br>- Build container image.<br>- Chạy và quản lý container.<br>- Xem lại mạng của container. | 09/11/2026 | 09/11/2026 | [FCJ Lab 000015](https://000015.awsfcaj.com/) |
| 3 | **Lab: Amazon ECS**<br>- Tìm hiểu kiến trúc ECS.<br>- Cấu hình ECS cluster.<br>- Xem lại task definition.<br>- Triển khai workload dạng container.<br>- Tìm hiểu quản lý dịch vụ container. | 10/11/2026 | 10/11/2026 | [FCJ Lab 000016](https://000016.awsfcaj.com/) |
| 4 | **Lab: Amazon ECS và AWS Fargate**<br>- Hiểu hạ tầng container serverless.<br>- Cấu hình ECS task definition.<br>- Triển khai workload bằng Fargate.<br>- Cấu hình mạng và quyền.<br>- Xem lại giám sát container. | 11/11/2026 | 11/11/2026 | [FCJ Lab 000067](https://000067.awsfcaj.com/) |
| 5 | **Lab: AWS Cloud Development Kit**<br>- Tìm hiểu khái niệm AWS CDK.<br>- Hiểu construct và stack.<br>- Định nghĩa hạ tầng bằng ngôn ngữ lập trình.<br>- Synth ra template hạ tầng.<br>- Thực hành triển khai hạ tầng. | 12/11/2026 | 12/11/2026 | [FCJ Lab 000038](https://000038.awsfcaj.com/) |
| 6 | **Lab: AWS CodePipeline**<br>- Hiểu quy trình CI/CD.<br>- Cấu hình các stage của pipeline.<br>- Tìm hiểu các bước source, build và deploy.<br>- Chạy pipeline phân phối ứng dụng.<br>- Xem kết quả triển khai. | 13/11/2026 | 13/11/2026 | [FCJ Lab 000017](https://000017.awsfcaj.com/) |

### Kết quả đạt được tuần 9
* **Phát triển container**
    * Thực hành build Docker image và chạy container, phân biệt image tái sử dụng với phiên bản đang chạy.
    * Xem lại mạng của container và tầm quan trọng của cổng ứng dụng, cấu hình lúc chạy.
* **ECS và Fargate**
    * Liên hệ ECS cluster, task definition, task và service với việc triển khai và duy trì ứng dụng container.
    * Tìm hiểu Fargate là lựa chọn tính toán được quản lý, giảm việc quản trị máy chủ nhưng vẫn phải lo mạng và quyền.
    * Xem vai trò của log container và trạng thái task khi điều tra việc khởi động hoặc tính sẵn sàng của dịch vụ.
* **Tự động hoá hạ tầng và phân phối**
    * Tìm hiểu construct, stack của CDK và việc sinh template hạ tầng từ mã.
    * Liên hệ việc triển khai bằng CDK với vòng đời CloudFormation bên dưới.
    * Xem các stage của CodePipeline và sự tách biệt trách nhiệm source, build, deploy.
* **Nhìn lại và hạn chế**
    * Container chạy được trên máy chưa đủ chứng tỏ ứng dụng triển khai được trên AWS; quyền thực thi, cấu hình và truy cập mạng có thể khác.
    * Tự chẩn đoán task lỗi, stage pipeline và hành vi rollback vẫn là mục tiêu luyện tập. Chưa đo độ tin cậy triển khai production.
