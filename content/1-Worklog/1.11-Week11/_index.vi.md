---
title: "Worklog Tuần 11"
date: 2026-11-27
weight: 11
chapter: false
pre: " <b> 1.11. </b> "
---

### Mục tiêu tuần 11
* Tìm hiểu xử lý bất đồng bộ.
* Hiểu CI/CD cho ứng dụng serverless.
* Phát triển kỹ năng giám sát ứng dụng.
* Tìm hiểu GraphQL API bằng AWS AppSync.
* Hiểu điều phối workflow bằng AWS Step Functions.
* Áp dụng kiến thức trong kỳ thực tập vào bản đồ báo cáo sự cố giao thông serverless, gồm triển khai, kiểm thử, bảo mật và xử lý sự cố.

### Công việc trong tuần
| Thứ | Công việc | Ngày bắt đầu | Ngày hoàn thành | Tài liệu tham khảo |
| --- | --- | --- | --- | --- |
| 2 | **Lab: Xử lý sự kiện với SQS và SNS**<br>- Tìm hiểu nhắn tin bất đồng bộ.<br>- Cấu hình Amazon SQS queue.<br>- Cấu hình Amazon SNS topic.<br>- Tích hợp thành phần hướng sự kiện.<br>- Kiểm tra việc xử lý message. | 23/11/2026 | 23/11/2026 | [FCJ Lab 000083](https://000083.awsfcaj.com/) |
| 3 | **Lab: CI/CD cho ứng dụng serverless**<br>- Xem lại quy trình triển khai serverless.<br>- Cấu hình quy trình phân phối tự động.<br>- Tìm hiểu các stage build ứng dụng.<br>- Chạy pipeline triển khai serverless.<br>- Xem kết quả triển khai. | 24/11/2026 | 24/11/2026 | [FCJ Lab 000084](https://000084.awsfcaj.com/) |
| 4 | **Lab: Giám sát ứng dụng serverless**<br>- Tìm hiểu công cụ giám sát serverless.<br>- Xem metrics thực thi của Lambda.<br>- Phân tích log ứng dụng.<br>- Tìm hiểu giám sát hiệu năng.<br>- Thực hành nhận diện sự cố vận hành. | 25/11/2026 | 25/11/2026 | [FCJ Lab 000085](https://000085.awsfcaj.com/) |
| 5 | **Lab: AWS AppSync**<br>- Hiểu khái niệm GraphQL API.<br>- Tìm hiểu cấu hình AppSync.<br>- Định nghĩa schema dữ liệu.<br>- Xem lại tích hợp nguồn dữ liệu.<br>- Kiểm tra thao tác GraphQL. | 26/11/2026 | 26/11/2026 | [FCJ Lab 000086](https://000086.awsfcaj.com/) |
| 6 | **Lab: AWS Step Functions**<br>- Hiểu điều phối workflow.<br>- Tìm hiểu định nghĩa state machine.<br>- Tích hợp thao tác của dịch vụ AWS.<br>- Chạy workflow ứng dụng.<br>- Xem kết quả chạy workflow. | 27/11/2026 | 27/11/2026 | [FCJ Lab 000047](https://000047.awsfcaj.com/) |
| 6 | **Dự án (làm thêm): Bản đồ báo cáo sự cố giao thông serverless**<br>- Thiết kế và hoàn thiện kiến trúc AWS.<br>- Phát triển giao diện bản đồ và năm Lambda function.<br>- Tích hợp tải ảnh, kiểm duyệt, bình chọn và hết hạn sự cố.<br>- Triển khai và kiểm thử bản mẫu trên AWS.<br>- Ghi lại lỗi, cách sửa và hạn chế còn lại. | 27/11/2026 | 27/11/2026 | [Workshop](../../5-workshop/) |



### Kết quả đạt được tuần 11
* Học cách phân biệt xử lý message qua hàng đợi bằng SQS với phân phối thông báo bằng SNS.
* Tìm hiểu quy trình phân phối tự động cho ứng dụng serverless.
* Thực hành xem metric và log của Lambda để xử lý sự cố vận hành.
* Gắn khái niệm trong lab với dự án:
    * SQS cho công việc xếp hàng, SNS cho thông báo và Step Functions để điều phối workflow.
    * Log và metric của Lambda để quan sát việc thực thi bất đồng bộ.
    * Schema và tích hợp nguồn dữ liệu của AppSync như một cách làm API khác.
* Áp dụng kiến thức vào bản mẫu hoạt động của bản đồ báo cáo sự cố giao thông. Dự án giúp nối các dịch vụ trước đó học riêng lẻ.
    * Đặt giao diện trong Amazon S3 riêng tư sau CloudFront với Origin Access Control, dùng Amazon Location Service để hiển thị bản đồ và đổi toạ độ thành địa chỉ.
    * Hiện thực năm Lambda function để liệt kê sự cố, gửi báo cáo, bình chọn, kiểm duyệt ảnh tải lên và cho báo cáo cũ hết hạn. Dùng API Gateway và các bảng DynamoDB cho sự cố và phiếu bầu.
    * Dùng presigned URL để trình duyệt tải thẳng lên, S3 event notification và Rekognition để kiểm duyệt, SNS để thông báo, và EventBridge Scheduler cho phần dọn dẹp.
* Sửa lại kiến trúc sau khi phát hiện các kết nối dịch vụ chưa đúng, gồm đường thông báo từ Lambda kiểm duyệt đến SNS và quyền truy cập DynamoDB của phần dọn dẹp.
* Kiểm thử bản mẫu trên AWS ngày 27/11:
    * Mở bản đồ TP. Hồ Chí Minh qua CloudFront và gửi một ảnh thử. Có địa chỉ trả về, nhưng chưa kiểm tra độ chính xác.
    * Xác nhận phiếu bầu thứ hai bị từ chối với HTTP 409, và Lambda dọn dẹp gọi bằng tay đã cho một báo cáo hết hạn.
    * Xác nhận truy cập thẳng S3 và gọi API thiếu header bí mật trả về HTTP 403. Request báo cáo rỗng trả về HTTP 400.
* Gặp khó khăn khi cấu hình tải lên bằng presigned URL. Kiểm tra các header được ký cho thấy content type chưa được ký; đã sửa để ký thêm và tránh checksum SDK tự sinh không cần thiết có thể làm hỏng việc tải từ trình duyệt.
* Cách kiểm duyệt đầu tiên chưa đủ: ảnh bàn phím được duyệt vì bộ lọc chỉ kiểm tra nội dung phản cảm. Đã thêm nhận diện nhãn của Rekognition và xác nhận ảnh bàn phím và ảnh chỉ có chữ sau đó bị từ chối.
* Còn một lỗi: ảnh người ngồi trong ô tô gửi dưới loại ngập nước vẫn qua kiểm duyệt. Điều này cho thấy nhận ra vật thể liên quan chưa xác định được loại sự cố có đúng hay sự cố có thật.
* Rà soát bản mẫu theo các khía cạnh vận hành, bảo mật, độ tin cậy, hiệu năng và chi phí. Camera và GPS trên điện thoại, kiểm thử tải, giới hạn của WAF, việc nhận thông báo và lịch tự chạy vẫn cần kiểm chứng. Đăng nhập, lọc theo từng loại sự cố, dead-letter queue và triển khai tự động là cải tiến sau này.
* Gặp khoản phí AWS Directory Service ngoài dự kiến khoảng 50 USD ngày 26/11. Đã xoá dịch vụ và nhận ra giám sát chi phí và dọn tài nguyên là trách nhiệm vận hành quan trọng. Chưa xác nhận hoá đơn cuối cùng.
