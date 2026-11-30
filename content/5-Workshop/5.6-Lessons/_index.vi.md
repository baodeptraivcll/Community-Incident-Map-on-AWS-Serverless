---
title: "Sự cố, đánh giá và hướng phát triển"
date: 2026-11-27
weight: 6
chapter: false
pre: " <b> 5.6. </b> "
---

### Sự cố đã gặp và cách xử lý
| Sự cố | Xử lý |
| --- | --- |
| Presigned URL chưa ký loại file | Phát hiện khi kiểm tra header được ký; thêm `signableHeaders` |
| Nguy cơ SDK chèn checksum làm trình duyệt tải lỗi | Đặt `requestChecksumCalculation: 'WHEN_REQUIRED'` |
| Ảnh bàn phím được duyệt | Bộ lọc chỉ chặn nội dung phản cảm; thêm `DetectLabels` |
| Ảnh ô tô qua được khi chọn "Ngập nước" | **Chưa sửa.** Cần đối chiếu nhãn theo từng loại, hoặc dùng mô hình đọc ảnh |

### Đối chiếu AWS Well-Architected
| Trụ cột | Đã làm | Còn thiếu |
| --- | --- | --- |
| Vận hành | Log, 2 alarm, tài liệu triển khai và dọn dẹp | Hạ tầng dạng mã, CI/CD, tracing |
| Bảo mật | S3 riêng tư, OAC, role riêng cho từng Lambda, WAF, bỏ EXIF, MFA | Đăng nhập, quản lý bí mật bằng dịch vụ chuyên dụng, làm mờ khuôn mặt. API Gateway vẫn có endpoint công khai và chỉ dựa vào header bí mật |
| Độ tin cậy | Dịch vụ managed, ghi có điều kiện, transaction | Dead-letter queue cho kiểm duyệt, sao lưu và PITR. Báo cáo lỗi kiểm duyệt có thể nằm ở `PENDING` đến khi hết hạn |
| Hiệu năng | CDN, nén ảnh phía client, truy vấn bằng GSI | Chỉ mục không gian: hiện lọc theo khung bản đồ trong Lambda, tối đa 300 mục và có giới hạn số trang. Hạn mức Lambda của tài khoản demo là 10 lượt đồng thời |
| Chi phí | Serverless, on-demand, lifecycle, TTL, log 14 ngày | Đo chi phí thực tế; WAF là phí cố định đáng kể khi ít dùng |

### Giới hạn
Mỗi IP một phiếu nên người dùng chung mạng bị chung lượt và đổi mạng thì bỏ phiếu lại được. Rekognition không xác minh sự cố có thật.

### Hướng phát triển
Lọc theo từng loại sự cố, Amazon Cognito, trang kiểm duyệt, SQS kèm dead-letter queue, chỉ mục geohash, CDK và CI/CD.
