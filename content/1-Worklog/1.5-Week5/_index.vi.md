---
title: "Worklog Tuần 5"
date: 2026-11-27
weight: 5
chapter: false
pre: " <b> 1.5. </b> "
---

### Mục tiêu tuần 5
* Hiểu tự động mở rộng và tính sẵn sàng của ứng dụng.
* Giám sát hạ tầng AWS bằng Amazon CloudWatch.
* Tìm hiểu quản lý DNS với Amazon Route 53.
* Thực hành thao tác cơ sở dữ liệu NoSQL.
* Hiểu về caching cho ứng dụng.

### Công việc trong tuần
| Thứ | Công việc | Ngày bắt đầu | Ngày hoàn thành | Tài liệu tham khảo |
| --- | --- | --- | --- | --- |
| 2 | **Lab: EC2 Auto Scaling**<br>- Cấu hình EC2 launch template.<br>- Tạo Auto Scaling group.<br>- Cấu hình dung lượng.<br>- Xem lại chính sách mở rộng.<br>- Quan sát hành vi tự động mở rộng. | 12/10/2026 | 12/10/2026 | [FCJ Lab 000006](https://000006.awsfcaj.com/) |
| 3 | **Lab: Amazon CloudWatch**<br>- Tìm hiểu CloudWatch metrics.<br>- Giám sát tài nguyên AWS.<br>- Cấu hình CloudWatch alarm.<br>- Tìm hiểu dashboard giám sát.<br>- Xem lại thực hành giám sát vận hành. | 13/10/2026 | 13/10/2026 | [FCJ Lab 000008](https://000008.awsfcaj.com/) |
| 4 | **Lab: Amazon Route 53**<br>- Hiểu cơ chế phân giải DNS.<br>- Tìm hiểu tài nguyên Route 53.<br>- Xem lại hosted zone và bản ghi DNS.<br>- Học phân giải DNS hybrid.<br>- Kiểm tra kết nối DNS. | 14/10/2026 | 14/10/2026 | [FCJ Lab 000010](https://000010.awsfcaj.com/) |
| 5 | **Lab: Amazon DynamoDB**<br>- Tạo bảng DynamoDB.<br>- Hiểu partition key và sort key.<br>- Thực hiện thao tác dữ liệu cơ bản.<br>- Tìm hiểu query và scan.<br>- Xem lại thiết kế cơ sở dữ liệu NoSQL. | 15/10/2026 | 15/10/2026 | [FCJ Lab 000060](https://000060.awsfcaj.com/) |
| 6 | **Lab: Amazon ElastiCache**<br>- Hiểu caching trong bộ nhớ.<br>- Tìm hiểu cấu hình ElastiCache.<br>- Cấu hình kết nối cache.<br>- Thực hành thao tác cache cơ bản.<br>- Xem lại việc tối ưu hiệu năng ứng dụng. | 16/10/2026 | 16/10/2026 | [FCJ Lab 000061](https://000061.awsfcaj.com/) |

### Kết quả đạt được tuần 5
* **Khả năng mở rộng và giám sát**
    * Liên hệ EC2 launch template với Auto Scaling group và hiểu vai trò của dung lượng tối thiểu, mong muốn và tối đa.
    * Xem lại cách chính sách mở rộng phản ứng theo metric của workload thay vì thêm instance một cách tuỳ ý.
    * Tìm hiểu metric, alarm và dashboard của CloudWatch như công cụ quan sát hạ tầng và nhận biết trạng thái bất thường.
* **DNS và truy cập dữ liệu**
    * Làm việc với hosted zone và bản ghi DNS của Route 53, phân biệt phân giải tên với tính sẵn sàng của ứng dụng.
    * Thực hành thao tác theo khoá trên DynamoDB và liên hệ partition key, sort key với cách ứng dụng truy cập dữ liệu.
    * So sánh Query và Scan theo lượng dữ liệu phải xét, nhận ra tầm quan trọng của việc thiết kế khoá trước khi xây ứng dụng.
* **Caching và hiệu năng**
    * Tìm hiểu ElastiCache như cách giảm công việc lặp lại ở backend, xét cả cache miss, hết hạn và dữ liệu cũ.
    * Nhận ra việc thêm cache kéo theo các vấn đề mới về vận hành và tính nhất quán.
* **Nhìn lại và hạn chế**
    * Các lab giúp có kiến thức cấu hình nhưng không cho bằng chứng về cải thiện hiệu năng ở quy mô production.
    * Kiểm thử tải, chọn ngưỡng alarm và đo hiệu quả cache vẫn là phần cần cải thiện.
