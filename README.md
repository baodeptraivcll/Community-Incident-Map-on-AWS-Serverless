# Bản đồ sự cố cộng đồng trên AWS Serverless

Website giúp mọi người báo và xem các sự cố giao thông quanh mình như ngập nước, kẹt xe, tai nạn hay đường hỏng. Người dùng gửi báo cáo kèm ảnh và vị trí, người khác xem trên bản đồ rồi bình chọn sự cố "Vẫn còn" hay "Đã hết".

## Chức năng chính

- Gửi báo cáo kèm ảnh, lấy vị trí bằng GPS hoặc chạm trên bản đồ.
- Kiểm duyệt ảnh tự động, chỉ hiển thị báo cáo đã được duyệt.
- Bình chọn, mỗi địa chỉ IP một lần cho mỗi sự cố.
- Báo cáo tự hết hạn sau 24 giờ.

## Công nghệ

Amazon S3, CloudFront, AWS WAF, API Gateway, Lambda, DynamoDB, Rekognition, Amazon Location Service, EventBridge Scheduler, SNS và CloudWatch.

## Báo cáo

Repo này là mã nguồn trang báo cáo thực tập của dự án, nhóm DongCamCongKho.

- [Xem báo cáo (tiếng Việt)](https://baodeptraivcll.github.io/Community-Incident-Map-on-AWS-Serverless/vi/)
- [View the report (English)](https://baodeptraivcll.github.io/Community-Incident-Map-on-AWS-Serverless/)

Trang được dựng bằng Hugo, dùng giao diện của [fcj-workshop-template](https://github.com/thienluhoan/fcj-workshop-template). Để xem trên máy, cài Hugo Extended 0.134.3 rồi chạy `hugo server`.
