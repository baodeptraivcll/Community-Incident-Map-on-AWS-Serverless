---
title: "Worklog Tuần 7"
date: 2026-11-27
weight: 7
chapter: false
pre: " <b> 1.7. </b> "
---

### Mục tiêu tuần 7
* Tìm hiểu tự động hoá hạ tầng bằng AWS Lambda.
* Hiểu việc gắn thẻ và tổ chức tài nguyên.
* Thực hành quản lý vận hành bằng Systems Manager.
* Tìm hiểu truy cập từ xa an toàn bằng Session Manager.
* Học Infrastructure as Code với CloudFormation.

### Công việc trong tuần
| Thứ | Công việc | Ngày bắt đầu | Ngày hoàn thành | Tài liệu tham khảo |
| --- | --- | --- | --- | --- |
| 2 | **Lab: Tự động hoá serverless với AWS Lambda**<br>- Tạo Lambda function.<br>- Cấu hình quyền thực thi.<br>- Tìm hiểu thực thi theo sự kiện.<br>- Kiểm tra hoạt động của function.<br>- Xem log thực thi. | 26/10/2026 | 26/10/2026 | [FCJ Lab 000022](https://000022.awsfcaj.com/) |
| 3 | **Lab: Tags và Resource Groups**<br>- Hiểu việc gắn thẻ tài nguyên AWS.<br>- Gắn thẻ cho tài nguyên.<br>- Cấu hình resource group.<br>- Tổ chức tài nguyên theo workload.<br>- Xem lại quản trị tài nguyên. | 27/10/2026 | 27/10/2026 | [FCJ Lab 000027](https://000027.awsfcaj.com/) |
| 4 | **Lab: AWS Systems Manager**<br>- Tìm hiểu khả năng của Systems Manager.<br>- Chuẩn bị managed instance.<br>- Xem lại tính năng quản lý vận hành.<br>- Thực hành quản trị tài nguyên tập trung.<br>- Tìm hiểu tự động hoá vận hành. | 28/10/2026 | 28/10/2026 | [FCJ Lab 000031](https://000031.awsfcaj.com/) |
| 5 | **Lab: Systems Manager Session Manager**<br>- Cấu hình quyền IAM cần thiết.<br>- Chuẩn bị instance được quản lý.<br>- Thiết lập kết nối Session Manager.<br>- Thực hành quản trị instance từ xa.<br>- Xem lại truy cập từ xa an toàn. | 29/10/2026 | 29/10/2026 | [FCJ Lab 000058](https://000058.awsfcaj.com/) |
| 6 | **Lab: AWS CloudFormation**<br>- Hiểu Infrastructure as Code.<br>- Tìm hiểu template CloudFormation.<br>- Tạo CloudFormation stack.<br>- Xem tài nguyên và sự kiện của stack.<br>- Thực hành quản lý vòng đời hạ tầng. | 30/10/2026 | 30/10/2026 | [FCJ Lab 000037](https://000037.awsfcaj.com/) |

### Kết quả đạt được tuần 7
* **Tự động hoá với Lambda**
    * Tìm hiểu thực thi theo sự kiện và quan hệ giữa mã function, execution role và sự kiện kích hoạt.
    * Xem log thực thi để phân biệt hành vi của ứng dụng với lỗi quyền hoặc cấu hình.
* **Tổ chức tài nguyên và vận hành**
    * Thực hành dùng tag và resource group để tổ chức tài nguyên theo workload và mục đích.
    * Nhận ra việc gắn tag nhất quán giúp theo dõi người phụ trách và tra cứu chi phí.
    * Tìm hiểu managed instance của Systems Manager và điều kiện cần để quản trị tập trung.
    * Liên hệ Session Manager với truy cập từ xa an toàn không cần thường xuyên mở cổng SSH, đồng thời nhận ra vẫn cần quyền IAM và kết nối phù hợp.
* **Infrastructure as Code**
    * Làm việc với template và stack CloudFormation để hiểu cách định nghĩa tài nguyên và sự phụ thuộc.
    * Xem sự kiện của stack làm căn cứ điều tra tiến trình và lỗi triển khai.
    * Nhận ra định nghĩa hạ tầng lặp lại được giúp dễ rà soát cấu hình nhưng không loại bỏ lỗi triển khai.
* **Nhìn lại và hạn chế**
    * Bước tiếp theo là bớt phụ thuộc vào hướng dẫn, luyện chẩn đoán thao tác stack thất bại và khôi phục an toàn. Không ghi nhận lần triển khai lỗi cụ thể nào.
