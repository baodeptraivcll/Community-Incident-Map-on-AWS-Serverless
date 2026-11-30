---
title: "Worklog Tuần 4"
date: 2026-11-27
weight: 4
chapter: false
pre: " <b> 1.4. </b> "
---

### Mục tiêu tuần 4
* Triển khai và cấu hình Amazon EC2 instance.
* Hiểu IAM role cho tài nguyên tính toán.
* Thực hành quản lý dịch vụ AWS bằng dòng lệnh.
* Triển khai website tĩnh bằng Amazon S3.
* Cấu hình cơ sở dữ liệu quan hệ được quản lý.

### Công việc trong tuần
| Thứ | Công việc | Ngày bắt đầu | Ngày hoàn thành | Tài liệu tham khảo |
| --- | --- | --- | --- | --- |
| 2 | **Lab: Amazon EC2**<br>- Khởi chạy EC2 instance.<br>- Chọn AMI và loại instance.<br>- Cấu hình mạng cho instance.<br>- Cấu hình security group.<br>- Kết nối và quản lý instance.<br>- Xem lại vòng đời instance. | 05/10/2026 | 05/10/2026 | [FCJ Lab 000004](https://000004.awsfcaj.com/) |
| 3 | **Lab: IAM role cho EC2**<br>- Tạo IAM role.<br>- Cấu hình quyền cho EC2.<br>- Gắn role vào instance.<br>- Truy cập tài nguyên bằng thông tin xác thực tạm thời.<br>- Xem lại cách quản lý thông tin xác thực an toàn. | 06/10/2026 | 06/10/2026 | [FCJ Lab 000048](https://000048.awsfcaj.com/) |
| 4 | **Lab: AWS CLI**<br>- Cấu hình môi trường AWS CLI.<br>- Xem lại các phương thức xác thực AWS.<br>- Chạy lệnh quản lý tài nguyên.<br>- Lấy thông tin tài nguyên AWS.<br>- Thực hành quản trị bằng dòng lệnh. | 07/10/2026 | 07/10/2026 | [FCJ Lab 000011](https://000011.awsfcaj.com/) |
| 5 | **Lab: Website tĩnh với Amazon S3**<br>- Tạo S3 bucket.<br>- Tải tài nguyên website lên.<br>- Cấu hình static website hosting.<br>- Xem lại quyền truy cập bucket.<br>- Kiểm tra khả năng truy cập website. | 08/10/2026 | 08/10/2026 | [FCJ Lab 000057](https://000057.awsfcaj.com/) |
| 6 | **Lab: Amazon RDS**<br>- Tìm hiểu các engine cơ sở dữ liệu quan hệ.<br>- Cấp phát cơ sở dữ liệu RDS.<br>- Cấu hình mạng cho cơ sở dữ liệu.<br>- Cấu hình quyền truy cập.<br>- Kiểm tra kết nối cơ sở dữ liệu. | 09/10/2026 | 09/10/2026 | [FCJ Lab 000005](https://000005.awsfcaj.com/) |

### Kết quả đạt được tuần 4
* **EC2 và danh tính**
    * Thực hành chọn AMI, loại instance và cấu hình mạng phù hợp cho một workload EC2.
    * Liên hệ yêu cầu kết nối với quy tắc security group, địa chỉ instance và cách truy cập đã chọn.
    * Tìm hiểu vòng đời instance và tầm quan trọng của việc kiểm tra tài nguyên nào còn tính phí sau bài tập.
    * Hiểu cách IAM role cho EC2 cấp thông tin xác thực tạm thời thay vì lưu access key dài hạn trong mã ứng dụng.
* **Quản trị bằng dòng lệnh**
    * Thực hành dùng AWS CLI để xem và quản lý tài nguyên, đối chiếu tham số lệnh với thiết lập trên console.
    * Nhận ra tầm quan trọng của việc kiểm tra danh tính và Region đang dùng trước khi chạy lệnh làm thay đổi tài nguyên.
* **Triển khai lưu trữ và cơ sở dữ liệu**
    * Thực hiện cấu hình website tĩnh trên S3, gồm tải đối tượng lên và quyền truy cập.
    * Phân biệt website endpoint với truy cập đối tượng riêng tư, và nhận ra việc mở công khai phải là lựa chọn thiết kế có chủ đích.
    * Tìm hiểu việc chọn engine RDS, mạng cho cơ sở dữ liệu và yêu cầu kết nối.
* **Nhìn lại và xử lý sự cố**
    * Tạo tài nguyên thành công chưa chứng tỏ ứng dụng truy cập được. Còn phải kiểm tra đường mạng, thông tin xác thực và quyền.
    * Vẫn cần luyện thêm việc tự xử lý sự cố và dọn tài nguyên; worklog hiện có không ghi lỗi kết nối cụ thể hay thời gian triển khai đo được.
