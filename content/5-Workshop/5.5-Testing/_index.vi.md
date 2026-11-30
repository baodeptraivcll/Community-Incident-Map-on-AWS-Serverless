---
title: "Kiểm thử và giám sát"
date: 2026-11-27
weight: 5
chapter: false
pre: " <b> 5.5. </b> "
---

### Kiểm thử trên AWS thật (27/11/2026)
| Kịch bản | Kết quả |
| --- | --- |
| Mở web qua CloudFront | Bản đồ khu vực TP.HCM hiển thị |
| Gửi báo cáo kèm ảnh tạo bằng máy (trước khi thêm lọc liên quan) | Tải lên và được duyệt; có địa chỉ trả về (chưa đối chiếu độ chính xác) |
| Bình chọn hai lần | Lần đầu `200`, lần hai `409` |
| Đặt báo cáo quá hạn rồi gọi Lambda Cleanup | `{"expired":1}` |
| Truy cập trực tiếp S3 | `403` |
| Gọi thẳng API Gateway không có header bí mật | `403` |
| `POST /api/reports` với dữ liệu rỗng | `400`, "Loại sự cố không hợp lệ" |
| Chạy lại ảnh bàn phím qua bộ lọc mới | `REJECTED` (Computer Keyboard...) |
| Chạy lại ảnh chỉ có chữ | `REJECTED` (City, Text, Logo...) |
| Email SNS khi báo cáo bị từ chối | Đã nhận được thư, có mã sự cố, trạng thái, lý do và đường dẫn ảnh |
| Ảnh người trong ô tô, chọn loại "Ngập nước" | **Không đạt:** vẫn `APPROVED` vì có nhãn Vehicle, Car |

Log kiểm duyệt có dạng (rút gọn):

```json
{"incidentId":"<id>","status":"APPROVED","reasons":[]}
```

### Số liệu từ Console (map-moderation)

| Chỉ số trong khoảng 1 tuần (xem ngày 30/11/2026) | Giá trị |
| --- | --- |
| Số lần gọi | 6 |
| Thời gian chạy nhỏ nhất / trung bình / lớn nhất | 715 / 1.182 / 1.672 ms |
| Lỗi / Throttle | 0 / 0 |
| Tỷ lệ thành công | 100% |
| Kết quả trong log | 3 `APPROVED`, 3 `REJECTED` |

"Thành công" nghĩa là function chạy không lỗi, không có nghĩa là quyết định kiểm duyệt đúng. Mẫu chỉ gồm 6 lượt chạy thử, gồm cả các lượt trước khi thêm lọc liên quan. Trạng thái trong DynamoDB có thể khác log vì một báo cáo đã được ẩn thủ công và một báo cáo đã hết hạn.

### Kiểm thử trên máy với AWS giả lập
Kiểm tra dữ liệu không hợp lệ, lọc theo khung bản đồ, giả mạo `X-Forwarded-For`, bình chọn trùng, nhãn bị cấm, ảnh không liên quan và dọn dẹp. Các ca này đạt. Giao diện được thử với server giả lập, gồm trường hợp mô tả chứa HTML chỉ hiển thị dạng chữ.

### Chưa kiểm thử
- Ảnh sự cố thật qua bộ lọc mới.
- Ảnh phản cảm trên AWS thật.
- Giới hạn của WAF và throttling khi gửi dồn dập; kiểm thử tải.
- GPS và camera trên điện thoại.
- Cảnh báo CloudWatch khi có lỗi và lịch tự chạy.

### Cách tự kiểm tra

```powershell
curl.exe -i https://CF_DOMAIN/api/incidents
```

```powershell
aws logs tail /aws/lambda/map-moderation --since 1h --profile map --region ap-southeast-1
```

Trong CloudWatch, theo dõi `Invocations`, `Errors`, `Duration`, `Throttles` của Lambda và `4XXError`, `5XXError`, `Latency` của API.

![Log kiểm duyệt có cả APPROVED và REJECTED](/images/console/22-moderation-log.png)

*Hình 26: Log kiểm duyệt có cả APPROVED và REJECTED.*

![Metric của map-moderation trong 1 tuần](/images/console/23-lambda-metrics.png)

*Hình 27: Metric của map-moderation trong 1 tuần.*

![Trạng thái báo cáo trong DynamoDB (đã ẩn địa chỉ, toạ độ và mô tả)](/images/console/24-dynamodb-items.png)

*Hình 28: Trạng thái báo cáo trong DynamoDB (đã ẩn địa chỉ, toạ độ và mô tả).*

![Email SNS báo các báo cáo bị từ chối, nhận ngày 27/11/2026 (đã che Account ID)](/images/console/25-sns-rejected-email.png)

*Hình 29: Email SNS báo các báo cáo bị từ chối, nhận ngày 27/11/2026 (đã che Account ID).*
