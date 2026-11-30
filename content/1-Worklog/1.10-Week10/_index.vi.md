---
title: "Worklog Tuần 10"
date: 2026-11-27
weight: 10
chapter: false
pre: " <b> 1.10. </b> "
---

### Mục tiêu tuần 10
* Hiểu kiến trúc ứng dụng serverless.
* Phát triển backend bằng Lambda, S3 và DynamoDB.
* Tìm hiểu tích hợp frontend với API serverless.
* Tự động hoá triển khai hạ tầng serverless.
* Thực hiện xác thực người dùng và kết nối an toàn.

### Công việc trong tuần
| Thứ | Công việc | Ngày bắt đầu | Ngày hoàn thành | Tài liệu tham khảo |
| --- | --- | --- | --- | --- |
| 2 | **Lab: Phát triển backend serverless**<br>- Tìm hiểu kiến trúc backend serverless.<br>- Cấu hình Lambda function.<br>- Tích hợp Amazon S3 và DynamoDB.<br>- Cấu hình quyền cho ứng dụng.<br>- Kiểm tra chức năng backend. | 16/11/2026 | 16/11/2026 | [FCJ Lab 000078](https://000078.awsfcaj.com/) |
| 3 | **Lab: Frontend cho API serverless**<br>- Tìm hiểu kiến trúc frontend.<br>- Nối thành phần frontend với API backend.<br>- Cấu hình endpoint ứng dụng.<br>- Kiểm tra giao tiếp frontend và backend.<br>- Xem lại việc tích hợp ứng dụng. | 17/11/2026 | 17/11/2026 | [FCJ Lab 000079](https://000079.awsfcaj.com/) |
| 4 | **Lab: AWS Serverless Application Model**<br>- Tìm hiểu template AWS SAM.<br>- Định nghĩa tài nguyên ứng dụng serverless.<br>- Cấu hình tham số triển khai.<br>- Triển khai hạ tầng serverless.<br>- Xem lại tài nguyên đã triển khai. | 18/11/2026 | 18/11/2026 | [FCJ Lab 000080](https://000080.awsfcaj.com/) |
| 5 | **Lab: Amazon Cognito**<br>- Tìm hiểu xác thực ứng dụng.<br>- Cấu hình Cognito user pool.<br>- Xem lại đăng ký và đăng nhập.<br>- Tích hợp xác thực vào ứng dụng.<br>- Kiểm tra truy cập đã xác thực. | 19/11/2026 | 19/11/2026 | [FCJ Lab 000081](https://000081.awsfcaj.com/) |
| 6 | **Lab: Tên miền riêng và SSL**<br>- Tìm hiểu cấu hình tên miền riêng.<br>- Xem lại chứng chỉ SSL/TLS.<br>- Cấu hình tên miền cho ứng dụng.<br>- Xem lại kết nối HTTPS an toàn.<br>- Kiểm tra truy cập ứng dụng. | 20/11/2026 | 20/11/2026 | [FCJ Lab 000082](https://000082.awsfcaj.com/) |

### Kết quả đạt được tuần 10
* **Tích hợp backend serverless**
    * Tìm hiểu Lambda, S3 và DynamoDB như các thành phần bổ trợ cho logic ứng dụng, lưu đối tượng và dữ liệu có cấu trúc.
    * Liên hệ execution role với đúng thao tác backend cần, và nhận ra cần kiểm tra dữ liệu đầu vào.
    * Thực hành hình dung đường đi của request từ API endpoint đến xử lý backend và lưu dữ liệu.
* **Frontend và xác thực**
    * Thực hiện tích hợp frontend với API, xem cấu hình endpoint và cách xử lý phản hồi.
    * Nhận ra thiết lập cross-origin có thể gây lỗi tích hợp trên trình duyệt, khác với lỗi thực thi ở backend.
    * Tìm hiểu Cognito user pool, đăng ký và đăng nhập, phân biệt xác thực với phân quyền thực hiện thao tác trong ứng dụng.
* **Triển khai và HTTPS**
    * Xem template SAM và tham số triển khai như cách mô tả chung các tài nguyên serverless liên quan.
    * Tìm hiểu tên miền riêng và cấu hình chứng chỉ TLS, phân biệt phân giải DNS với xác thực HTTPS.
* **Nhìn lại và áp dụng**
    * Các bài tích hợp tạo nền tảng để thiết kế một ứng dụng serverless hoàn chỉnh thay vì học từng dịch vụ riêng lẻ.
    * Kiểm thử đầu cuối, request xác thực bị từ chối, xử lý lỗi và tự triển khai vẫn cần cải thiện; worklog không ghi nhận lỗi tích hợp cụ thể.
