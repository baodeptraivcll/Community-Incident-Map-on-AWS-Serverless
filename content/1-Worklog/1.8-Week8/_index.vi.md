---
title: "Worklog Tuần 8"
date: 2026-11-27
weight: 8
chapter: false
pre: " <b> 1.8. </b> "
---

### Mục tiêu tuần 8
* Hiểu kiểm soát truy cập nâng cao trên AWS.
* Tìm hiểu kết nối riêng tư đến Amazon S3.
* Học về mã hoá và quản lý khoá.
* Hiểu quản lý thông tin xác thực của ứng dụng một cách an toàn.
* Tìm hiểu bảo vệ ứng dụng web.

### Công việc trong tuần
| Thứ | Công việc | Ngày bắt đầu | Ngày hoàn thành | Tài liệu tham khảo |
| --- | --- | --- | --- | --- |
| 2 | **Lab: IAM Policy và Condition**<br>- Xem lại cấu trúc IAM policy.<br>- Tìm hiểu statement và condition.<br>- Cấu hình quyền có điều kiện.<br>- Kiểm tra thao tác được phép và bị từ chối.<br>- Xem lại kiểm soát quyền tối thiểu. | 02/11/2026 | 02/11/2026 | [FCJ Lab 000044](https://000044.awsfcaj.com/) |
| 3 | **Lab: Truy cập S3 riêng tư bằng VPC Endpoint**<br>- Xem lại kết nối riêng tư đến dịch vụ AWS.<br>- Cấu hình S3 VPC endpoint.<br>- Xem lại endpoint policy.<br>- Kiểm tra truy cập riêng tư đến S3.<br>- Hiểu lợi ích bảo mật mạng. | 03/11/2026 | 03/11/2026 | [FCJ Lab 000111](https://000111.awsfcaj.com/) |
| 4 | **Lab: AWS Key Management Service**<br>- Tìm hiểu AWS KMS.<br>- Tạo và cấu hình khoá mã hoá.<br>- Xem lại key policy.<br>- Tìm hiểu mã hoá và giải mã.<br>- Hiểu quản lý vòng đời khoá. | 04/11/2026 | 04/11/2026 | [FCJ Lab 000033](https://000033.awsfcaj.com/) |
| 5 | **Lab: AWS Secrets Manager**<br>- Tạo và lưu một secret.<br>- Cấu hình quyền truy cập secret.<br>- Lấy secret một cách an toàn.<br>- Tìm hiểu khái niệm xoay vòng secret.<br>- Xem lại quản lý thông tin xác thực an toàn. | 05/11/2026 | 05/11/2026 | [FCJ Lab 000096](https://000096.awsfcaj.com/) |
| 6 | **Lab: AWS Web Application Firewall**<br>- Tìm hiểu AWS WAF.<br>- Cấu hình Web ACL.<br>- Xem lại quy tắc bảo mật ứng dụng web.<br>- Gắn bảo vệ vào tài nguyên được hỗ trợ.<br>- Quan sát việc lọc request. | 06/11/2026 | 06/11/2026 | [FCJ Lab 000026](https://000026.awsfcaj.com/) |

### Kết quả đạt được tuần 8
* **Bảo vệ danh tính và mạng**
    * Tìm hiểu condition trong IAM policy và vai trò giới hạn thao tác vượt ngoài việc khớp action và resource cơ bản.
    * Xem xét cả tình huống được phép và bị từ chối như hai phép kiểm tra bổ sung cho một thiết kế quyền.
    * Làm việc với khái niệm S3 VPC endpoint và phân biệt kết nối mạng riêng tư với quyền truy cập bucket.
* **Mã hoá và quản lý bí mật**
    * Tìm hiểu tạo KMS key, key policy và quyền mã hoá, giải mã.
    * Nhận ra mã hoá không thay thế kiểm soát truy cập, và quyền trên key phải xét riêng với quyền trên dữ liệu.
    * Thực hiện việc lưu và lấy secret bằng Secrets Manager, liên hệ với việc tránh nhúng thông tin xác thực vào mã nguồn.
    * Xem xoay vòng secret như một quy trình vận hành, trong đó ứng dụng cũng phải xử lý thông tin xác thực mới.
* **Bảo vệ ứng dụng**
    * Tìm hiểu web ACL và rule của WAF để lọc request; phân biệt lọc request với xác thực người dùng và kiểm soát ở tầng mạng.
* **Nhìn lại và hạn chế**
    * Cấu hình bảo mật cần cả kiểm thử âm bên cạnh request thành công. Ứng dụng chạy được chưa chứng tỏ đã đạt quyền tối thiểu.
    * Cần luyện thêm về tương tác giữa các policy, request bị từ chối và tinh chỉnh rule trước khi khẳng định đã kiểm chứng bảo mật toàn diện.
