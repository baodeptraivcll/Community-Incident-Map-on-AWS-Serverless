---
title: "Blog 1"
date: 2026-11-27
weight: 1
chapter: false
pre: " <b> 3.1. </b> "
---

# GUARDDUTY VÀ DETECTIVE: KHÁC NHAU THẾ NÀO?

![Ảnh bìa Blog 1: GuardDuty và Detective](/images/blogs/blog1-guardduty-detective.png)

Hai dịch vụ này hay bị nhầm vì đều nằm trong mảng phát hiện và điều tra mối đe dọa của AWS, nhưng chúng làm hai việc khác nhau: **một bên phát hiện, một bên điều tra**.

### 1. Amazon GuardDuty: người gác cổng
Amazon GuardDuty là dịch vụ phát hiện mối đe dọa liên tục. Nó theo dõi môi trường AWS và báo động khi thấy hành vi đáng ngờ.

* Phân tích CloudTrail, VPC Flow Logs, DNS logs và nhiều nguồn khác.
* Dùng threat intelligence và machine learning để nhận ra bất thường.
* Tạo ra các finding (cảnh báo) kèm mức độ nghiêm trọng.
* Bật lên là chạy, không cần cài agent hay thay đổi kiến trúc.

*Ví dụ:* GuardDuty báo một EC2 instance đang liên lạc với địa chỉ IP nằm trong danh sách độc hại, hoặc một access key đang được dùng từ quốc gia bất thường.

### 2. Amazon Detective: người điều tra
Amazon Detective nhận cảnh báo đó và giúp bạn đào sâu để hiểu toàn bộ câu chuyện.

* Tự động liên kết dữ liệu từ CloudTrail, VPC Flow Logs và các finding của GuardDuty.
* Dựng biểu đồ quan hệ giữa tài khoản, IP, tài nguyên theo thời gian.
* Giúp xác định phạm vi ảnh hưởng và nguyên nhân gốc.

*Ví dụ:* Sau cảnh báo của GuardDuty, bạn mở Detective để xem access key đó đã gọi những API nào, từ những IP nào, và đã đụng đến những tài nguyên nào khác.

### 3. So sánh nhanh
| Tiêu chí | Amazon GuardDuty | Amazon Detective |
| --- | --- | --- |
| Vai trò | Phát hiện mối đe dọa | Điều tra và tìm nguyên nhân gốc |
| Câu hỏi trả lời | "Có chuyện gì đáng ngờ không?" | "Chuyện đó là gì, bắt đầu từ đâu, ảnh hưởng đến đâu?" |
| Kết quả | Finding (cảnh báo) | Biểu đồ và dòng thời gian hoạt động |
| Khi nào dùng | Hoạt động liên tục, theo dõi 24/7 | Sau khi có cảnh báo hoặc nghi ngờ |

### 4. Mối liên hệ
Detective không thay thế GuardDuty, mà đi sau nó. Một quy trình thường gặp:

1. GuardDuty phát hiện hành vi lạ và tạo finding.
2. Bạn mở finding đó, chuyển sang Detective để xem bối cảnh.
3. Dựa vào kết quả điều tra, bạn xử lý sự cố (thu hồi key, cô lập instance...).

**Lưu ý:** Hai dịch vụ kết hợp tốt với nhau vì finding của GuardDuty là một nguồn thông tin để điều tra trong Detective. Khi chuẩn bị bật Detective, nên xem phần khuyến nghị của AWS về việc dùng cùng tài khoản quản trị với GuardDuty để chuyển qua lại giữa hai dịch vụ thuận tiện.

### 5. Ghi nhớ
* **GuardDuty là phát hiện:** "Có gì đó không ổn!"
* **Detective là điều tra:** "Nó không ổn như thế nào, và do đâu?"

Giống camera an ninh và thám tử: camera phát hiện kẻ lạ mặt, thám tử xem lại băng để tìm ra họ là ai và đã làm gì.

### Tài liệu tham khảo
* [Amazon GuardDuty User Guide](https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html)
* [Amazon Detective User Guide](https://docs.aws.amazon.com/detective/latest/userguide/what-is-detective.html)
* [Prerequisites to enable Detective](https://docs.aws.amazon.com/detective/latest/userguide/detective-prerequisites.html)
* [Recommendations to enable Detective](https://docs.aws.amazon.com/detective/latest/userguide/detective-recommendations.html)

**Link bài đã đăng:** <https://www.facebook.com/share/p/19uLqWrtN4/>
