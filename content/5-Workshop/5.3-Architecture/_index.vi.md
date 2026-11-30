---
title: "Kiến trúc và luồng dữ liệu"
date: 2026-11-27
weight: 3
chapter: false
pre: " <b> 5.3. </b> "
---

![Sơ đồ kiến trúc](/images/architecture.jpg)

*Hình 3: Sơ đồ kiến trúc của hệ thống trên AWS.*

### Luồng dữ liệu
1. **Mở web:** người dùng → CloudFront (có WAF) → bucket S3 giao diện qua OAC.
2. **Tải bản đồ:** trình duyệt gọi Amazon Location Maps bằng API key giới hạn theo domain.
3. **Xem sự cố:** `GET /api/incidents` → CloudFront → API Gateway → Lambda Map → DynamoDB. Lambda trả kèm presigned URL để xem ảnh.
4. **Gửi báo cáo:** `POST /api/reports` → Lambda Report gọi ReverseGeocode, lưu trạng thái `PENDING`, cấp presigned URL. Trình duyệt `PUT` ảnh thẳng vào bucket ảnh.
5. **Kiểm duyệt:** S3 `ObjectCreated` → Lambda Moderation → Rekognition → cập nhật `APPROVED` hoặc `REJECTED`; ảnh bị từ chối được báo qua SNS.
6. **Bình chọn:** `POST /api/votes` → Lambda Vote ghi phiếu và tăng bộ đếm trong một transaction.
7. **Hết hạn:** EventBridge Scheduler (15 phút) → Lambda Cleanup → `EXPIRED`.

Cảnh báo CloudWatch gửi tới cùng SNS topic. Người nhận email là người kiểm duyệt, phải xác nhận đăng ký trước.

### Lý do chọn dịch vụ
| Dịch vụ | Lý do |
| --- | --- |
| Lambda, API Gateway | Không phải quản lý máy chủ, tính phí theo lượt dùng |
| DynamoDB on-demand | Truy vấn theo khoá và chỉ mục, hỗ trợ transaction và TTL |
| S3 | Lưu giao diện và ảnh, có lifecycle |
| CloudFront, WAF | HTTPS (cần cho camera và GPS), chung domain cho web và API, giới hạn request |
| Rekognition | Phân tích ảnh có sẵn, không phải huấn luyện mô hình |
| Amazon Location | Bản đồ và đổi toạ độ thành địa chỉ trong AWS |
| EventBridge, SNS, CloudWatch | Lịch chạy, thông báo, log và cảnh báo |
| IAM, AWS Budgets | Phân quyền và cảnh báo chi phí |

### Mô hình dữ liệu
| Bảng | Khoá | Ghi chú |
| --- | --- | --- |
| `Incidents` | `incidentId` | GSI `status-expiresAt-index` (`status`, `expiresAt`) |
| `Votes` | `incidentId` + `voterId` | `voterId` là SHA-256 của salt và IP |

Vòng đời trạng thái: `PENDING` → `APPROVED` hoặc `REJECTED`; `PENDING`/`APPROVED` quá hạn → `EXPIRED`.
