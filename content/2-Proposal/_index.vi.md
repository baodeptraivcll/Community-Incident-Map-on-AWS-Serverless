---
title: "Bản đề xuất"
date: 2026-11-27
weight: 2
chapter: false
pre: " <b> 2. </b> "
---

# Bản đồ sự cố cộng đồng
## Giải pháp AWS Serverless để báo cáo và theo dõi sự cố giao thông

**Nhóm:** DongCamCongKho (Lê Đức Gia Bảo – SE203495, Huỳnh Quang Trí – SE203594)

### 1. Tóm tắt điều hành
Bản đồ sự cố cộng đồng là một website để người đi đường gửi báo cáo ngập nước, kẹt xe, tai nạn hoặc đường hỏng, kèm ảnh và vị trí. Người khác xem sự cố trên bản đồ và bình chọn sự cố còn hay đã hết. Ảnh được kiểm duyệt tự động trước khi hiển thị, và mỗi báo cáo hết hạn sau 24 giờ. Hệ thống dùng các dịch vụ AWS Serverless để không phải quản lý máy chủ và trả phần lớn chi phí theo mức dùng. Phạm vi của dự án là bản mẫu ở quy mô demo, chạy trên trình duyệt, không yêu cầu đăng nhập.

### 2. Tuyên bố vấn đề
*Vấn đề hiện tại*
Người đi đường khó biết kịp thời đoạn nào đang có sự cố. Thông tin chia sẻ rời rạc thường thiếu vị trí chính xác, không có ảnh xác nhận và không cho biết sự cố đã hết chưa. Nếu cho người dùng tải ảnh tự do, hệ thống còn phải đối mặt với ảnh phản cảm, ảnh lạc đề và spam.

*Giải pháp*
Giao diện web được lưu trong Amazon S3 riêng tư và phân phối qua Amazon CloudFront, có AWS WAF bảo vệ. Amazon API Gateway và AWS Lambda xử lý việc xem sự cố, gửi báo cáo và bình chọn; dữ liệu nằm trong Amazon DynamoDB. Trình duyệt tải ảnh thẳng lên một bucket S3 riêng bằng presigned URL. Amazon Rekognition kiểm tra ảnh, Amazon SNS báo cho người kiểm duyệt khi ảnh bị từ chối, Amazon Location Service cung cấp bản đồ và địa chỉ, và Amazon EventBridge Scheduler kích hoạt việc dọn báo cáo hết hạn.

*Mục tiêu và phạm vi*
- Gửi được báo cáo gồm loại sự cố, ảnh và vị trí.
- Chỉ báo cáo đã qua kiểm duyệt mới hiện trên bản đồ.
- Mỗi địa chỉ IP bình chọn một lần cho mỗi sự cố.
- Báo cáo tự hết hạn sau 24 giờ.
- Có log, cảnh báo lỗi, dự toán chi phí và quy trình dọn dẹp.
- Ngoài phạm vi: đăng nhập, trang quản trị, ứng dụng di động, xác minh sự cố có thật, làm mờ khuôn mặt và biển số.

*Lợi ích và hoàn vốn đầu tư (ROI)*
Giải pháp gom thông tin sự cố vào một bản đồ có ảnh, vị trí và thời hạn, đồng thời là nền tảng để nhóm thực hành kiến trúc serverless hướng sự kiện. Dự án phục vụ học tập, **không có doanh thu và nhóm chưa đo lợi ích bằng số**, nên không đưa ra thời gian hoàn vốn. Chi phí hạ tầng ở mức demo ước tính khoảng 20 USD mỗi tháng (xem mục 6).

### 3. Kiến trúc giải pháp
Hệ thống chia thành các phần: phân phối tại biên, API và xử lý, dữ liệu, tải ảnh và kiểm duyệt, tác vụ định kỳ và giám sát. Region chính là Singapore (`ap-southeast-1`); web ACL cho CloudFront được tạo ở phạm vi Global.

![Sơ đồ kiến trúc](/images/architecture.jpg)

*Hình 1: Sơ đồ kiến trúc của hệ thống trên AWS.*

*Dịch vụ AWS sử dụng*
- *Amazon CloudFront*: phân phối giao diện và chuyển `/api/*` đến API Gateway.
- *AWS WAF*: bộ quy tắc phổ biến và 2 luật giới hạn theo IP.
- *Amazon S3*: 2 bucket riêng tư cho giao diện và ảnh.
- *Amazon API Gateway*: REST API với 3 đường dẫn.
- *AWS Lambda*: 5 hàm (xem sự cố, nhận báo cáo, bình chọn, kiểm duyệt, dọn dẹp).
- *Amazon DynamoDB*: bảng `Incidents` và `Votes`, chế độ on-demand.
- *Amazon Rekognition*: chặn nội dung phản cảm và kiểm tra nhãn liên quan đến sự cố.
- *Amazon Location Service*: hiển thị bản đồ và đổi toạ độ thành địa chỉ.
- *Amazon SNS*: gửi email cho người kiểm duyệt.
- *Amazon EventBridge Scheduler*: gọi hàm dọn dẹp mỗi 15 phút.
- *Amazon CloudWatch*: log, metric và cảnh báo.
- *AWS IAM, AWS Budgets*: phân quyền và cảnh báo chi phí.

*Thiết kế thành phần*
- *Giao diện web*: HTML, CSS, JavaScript và MapLibre GL JS; ảnh được thu nhỏ và bỏ EXIF trên trình duyệt.
- *Tiếp nhận báo cáo*: Lambda kiểm tra dữ liệu, lấy địa chỉ, lưu trạng thái `PENDING` và cấp presigned URL.
- *Kiểm duyệt*: sự kiện S3 `ObjectCreated` kích hoạt Lambda; kết quả là `APPROVED` hoặc `REJECTED`.
- *Lưu trữ dữ liệu*: chỉ mục theo trạng thái và hạn dùng để lấy sự cố đang hiển thị; ảnh tự xoá sau 10 ngày.
- *Bình chọn*: ghi phiếu và tăng bộ đếm trong một transaction; chỉ lưu mã băm của IP kèm salt.
- *Bảo mật truy cập*: Origin Access Control cho S3, header bí mật giữa CloudFront và API Gateway, role riêng cho từng Lambda.

### 4. Triển khai kỹ thuật
*Các giai đoạn triển khai*
1. *Nghiên cứu và vẽ kiến trúc*: xác định bài toán, chọn dịch vụ và vẽ sơ đồ.
2. *Phát triển*: xây dựng giao diện bản đồ và 5 hàm Lambda.
3. *Triển khai và kiểm thử*: tạo tài nguyên trên AWS bằng AWS CLI và kiểm thử trên hệ thống thật (mốc kiểm thử 27/11/2026).
4. *Điều chỉnh và tối ưu*: sửa cách ký presigned URL, bổ sung lọc ảnh theo nhãn liên quan, rà soát kiến trúc và lập dự toán trên AWS Pricing Calculator (28/11/2026).

*Yêu cầu kỹ thuật*
- *Giao diện*: trình duyệt hỗ trợ Canvas, định vị và HTTPS.
- *Backend*: Node.js 22.x trên Lambda (arm64) và AWS SDK for JavaScript v3.
- *Triển khai*: tài khoản AWS đã bật MFA, AWS CLI v2, quyền tạo các dịch vụ nêu trên. Chi tiết ở [Workshop 5.2](../5-workshop/5.2-prerequisites/).
- *Giới hạn*: ảnh tối đa 3 MB; API giới hạn 20 request mỗi giây, burst 40.

Về việc sử dụng công cụ AI trong dự án, xem [Workshop 5.1](../5-workshop/5.1-overview/).

### 5. Lộ trình & Mốc triển khai
Thời gian thực tập: 14/09/2026 – 14/12/2026. Chi tiết theo tuần nằm ở [Worklog](../1-worklog/).

- *Tháng 1 (14/09 – 13/10)*: học nền tảng AWS, luyện thi Cloud Practitioner, thực hành IAM, VPC, tính toán, lưu trữ và cơ sở dữ liệu.
- *Tháng 2 (14/10 – 13/11)*: thực hành mở rộng và giám sát, mạng, tự động hoá, bảo mật, container và CI/CD.
- *Tháng 3 (14/11 – 14/12)*: thực hành serverless; thực hiện dự án bản đồ sự cố, kiểm thử trên AWS ngày 27/11; thời gian còn lại dành cho hoàn thiện, tài liệu và demo (kế hoạch).
- *Sau triển khai (kế hoạch)*: lọc ảnh theo từng loại sự cố, bổ sung đăng nhập và trang kiểm duyệt.

### 6. Ước tính ngân sách
Xem bảng trên [AWS Pricing Calculator](https://calculator.aws/#/estimate?id=7b25fde59849c2a661d36cfa0a6e7b4e5edd3e83) (lập ngày 28/11/2026). Giả định mỗi tháng: 1.000 ảnh, 100.000 mảnh bản đồ, 100.000 lượt gọi API.

*Chi phí hạ tầng*

| Dịch vụ | USD/tháng |
| --- | --- |
| AWS WAF | 8,12 |
| Amazon Location Service (bản đồ) | 4,00 |
| Amazon Rekognition | 2,60 |
| Amazon CloudWatch | 0,55 |
| Amazon API Gateway | 0,42 |
| Amazon DynamoDB | 0,30 |
| AWS Lambda | 0,19 |
| Amazon S3 | 0,05 |
| **Tổng theo Calculator** | **16,23** |
| ReverseGeocode có lưu kết quả (cộng tay) | ~4 |
| **Tổng ước tính** | **~20,23** |

*Tổng*: khoảng 20,23 USD/tháng, tương đương khoảng 243 USD cho 12 tháng. Không có chi phí phần cứng.

Calculator hiển thị 0,00 USD cho ReverseGeocode có lưu kết quả nên khoản này được cộng tay và chưa xác nhận cho Singapore. Bảng chưa gồm CloudFront, SNS, EventBridge Scheduler, thuế và tín dụng. Phân tích chi tiết và cách tối ưu ở [Workshop 5.7](../5-workshop/5.7-cost-cleanup/).

### 7. Đánh giá rủi ro
*Ma trận rủi ro*
- Spam ảnh làm tăng chi phí: ảnh hưởng cao, xác suất trung bình.
- Kiểm duyệt sai (lọt ảnh hoặc loại nhầm): ảnh hưởng cao, xác suất cao.
- Ảnh chứa khuôn mặt, biển số: ảnh hưởng cao, xác suất trung bình.
- Bình chọn gian lận bằng cách đổi IP: ảnh hưởng trung bình, xác suất trung bình.
- API key bản đồ bị dùng trộm: ảnh hưởng trung bình, xác suất thấp.
- Xử lý kiểm duyệt lỗi nhiều lần: ảnh hưởng trung bình, xác suất thấp.

*Chiến lược giảm thiểu*
- Spam: WAF, giới hạn tốc độ, giới hạn dung lượng ảnh, cảnh báo ngân sách.
- Kiểm duyệt: cho chỉnh danh sách nhãn; hạn chế hiện tại là chưa đối chiếu ảnh với từng loại sự cố.
- Quyền riêng tư: bỏ EXIF và xoá ảnh sau 10 ngày; chưa có bước làm mờ.
- Bình chọn: mỗi IP một phiếu; hướng tới Amazon Cognito.
- API key: giới hạn quyền, domain và thời hạn.
- Lỗi xử lý: cảnh báo CloudWatch; cần bổ sung dead-letter queue.

*Kế hoạch dự phòng*
- Tắt CloudFront distribution để ngừng truy cập khi bị lạm dụng.
- Ẩn báo cáo sai bằng cách đổi trạng thái trong DynamoDB.
- Dựng lại tài nguyên bằng script triển khai đính kèm (script mới được chạy giả lập, cần kiểm chứng thêm).
- Gỡ toàn bộ tài nguyên theo hướng dẫn dọn dẹp nếu chi phí vượt mức chấp nhận.

### 8. Kết quả kỳ vọng
*Cải tiến kỹ thuật*
Một website chạy thực tế với đầy đủ luồng gửi báo cáo, kiểm duyệt, hiển thị, bình chọn và hết hạn, thay cho việc chia sẻ thông tin rời rạc.

*Giá trị dài hạn*
Kiến trúc và tài liệu song ngữ có thể dùng lại cho các bài toán nhận nội dung từ cộng đồng. Hướng phát triển: đăng nhập, trang kiểm duyệt, lọc ảnh theo từng loại sự cố, dead-letter queue, hạ tầng dạng mã và CI/CD.
