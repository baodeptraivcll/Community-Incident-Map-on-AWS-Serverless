---
title: "Chi phí và dọn dẹp"
date: 2026-11-27
weight: 7
chapter: false
pre: " <b> 5.7. </b> "
---

### Giả định mỗi tháng
| Chỉ số | Demo | Quy mô nhỏ |
| --- | --- | --- |
| Ảnh báo cáo | 1.000 | 10.000 |
| Lượt tải mảnh bản đồ | 100.000 | 1.000.000 |
| Lượt gọi API | 100.000 | 1.000.000 |

### Ước tính mức demo (USD/tháng)

**Link AWS Pricing Calculator:** <https://calculator.aws/#/estimate?id=7b25fde59849c2a661d36cfa0a6e7b4e5edd3e83> (lập ngày 28/11/2026; theo trang Calculator, link hết hạn sau 1 năm)

![Bảng dự toán trên AWS Pricing Calculator](/images/pricing-calculator.png)

*Hình 4: Bảng dự toán mức demo trên AWS Pricing Calculator.*

| Dịch vụ | Số liệu nhập mỗi tháng | USD |
| --- | --- | --- |
| AWS WAF (us-east-1) | 1 web ACL, 2 rule, 1 managed rule group, 200.000 request | 8,12 |
| Amazon Location: bản đồ | 100.000 mảnh bản đồ động | 4,00 |
| Amazon Rekognition | 1.000 ảnh nhãn + 1.000 ảnh kiểm duyệt | 2,60 |
| Amazon CloudWatch | 2 alarm, 0,5 GB log | 0,55 |
| API Gateway (REST) | 100.000 request | 0,42 |
| DynamoDB on-demand | 1 GB, 10.000 lượt ghi, 200.000 lượt đọc | 0,30 |
| AWS Lambda (Arm) | 104.000 lượt, 500 ms, 256 MB, không tính Free Tier | 0,19 |
| Amazon S3 | 1 GB, 1.100 lượt ghi, 50.000 lượt đọc | 0,05 |
| **Tổng theo Calculator** |  | **16,23** |
| Cộng tay: ReverseGeocode có lưu kết quả | 1.000 lượt | ~4 |
| **Tổng ước tính** |  | **~20,23** |

{{% notice warning %}}
Calculator nhận số liệu **Reverse Geocode - Stored** nhưng hiển thị **0,00 USD** (thử cả 1.000 và 100.000 lượt). Mức ~4 USD cho 1.000 lượt được cộng tay theo [bài viết trên blog AWS](https://aws.amazon.com/blogs/media/localized-news-and-sports-using-amazon-location-service/) (giá US East, bài đã cũ), **chưa xác nhận cho Singapore**. Bảng **chưa gồm CloudFront, SNS và EventBridge Scheduler**, chưa gồm thuế và tín dụng.
{{% /notice %}}

#### Quy mô nhỏ (tính nhẩm, không có trong link Calculator)

Với 10.000 ảnh, 1 triệu mảnh bản đồ và 1 triệu lượt gọi API: ngoại suy được khoảng **120–130 USD/tháng**, trong đó bản đồ ~40, ReverseGeocode có lưu ~40, Rekognition ~26, WAF ~9, API Gateway ~4 và các dịch vụ khác 2–10. Đây không phải kết quả từ Calculator.

### Tối ưu chi phí
- Nén ảnh còn cạnh dài tối đa 1600 px, giới hạn 3 MB.
- Chỉ gọi ReverseGeocode một lần cho mỗi báo cáo.
- Chỉ gọi `DetectLabels` khi ảnh đã qua bước kiểm duyệt phản cảm.
- DynamoDB on-demand, TTL, lifecycle S3, log 14 ngày.
- Gỡ WAF và các tài nguyên khi kết thúc demo.

### Dọn dẹp
Chỉ xoá tài nguyên của dự án này. Làm theo thứ tự:
1. EventBridge schedule `map-cleanup`.
2. CloudFront: Disable, chờ cập nhật xong, rồi Delete; sau đó xoá OAC.
3. WAF web ACL.
4. REST API `map-api`.
5. 5 Lambda function.
6. Làm rỗng rồi xoá 2 bucket (**mất toàn bộ ảnh**).
7. Bảng `Incidents`, `Votes` (**mất dữ liệu**).
8. SNS topic `map-moderation`.
9. API key `map-web`.
10. CloudWatch alarm và log group.
11. Các IAM role `map-*` của dự án.

Sau 1–2 ngày, kiểm tra **Billing → Bills** ở mọi region.
