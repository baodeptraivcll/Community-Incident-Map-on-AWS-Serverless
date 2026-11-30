---
title: "Worklog Tuần 6"
date: 2026-11-27
weight: 6
chapter: false
pre: " <b> 1.6. </b> "
---

### Mục tiêu tuần 6
* Phát triển kỹ năng thực hành mạng AWS.
* Hiểu phân phối nội dung bằng Amazon CloudFront.
* Tìm hiểu kiến trúc ứng dụng có tính sẵn sàng cao.
* Thực hành kết nối nhiều môi trường VPC.
* Giám sát lưu lượng mạng bằng VPC Flow Logs.

### Công việc trong tuần
| Thứ | Công việc | Ngày bắt đầu | Ngày hoàn thành | Tài liệu tham khảo |
| --- | --- | --- | --- | --- |
| 2 | **Lab: Workshop mạng trên AWS**<br>- Xem lại kiến trúc VPC.<br>- Tìm hiểu định tuyến mạng.<br>- Cấu hình thành phần mạng.<br>- Phân tích kết nối mạng.<br>- Thực hành xử lý sự cố mạng. | 19/10/2026 | 19/10/2026 | [FCJ Lab 000092](https://000092.awsfcaj.com/) |
| 3 | **Lab: Amazon CloudFront**<br>- Tìm hiểu mạng phân phối nội dung.<br>- Cấu hình CloudFront distribution.<br>- Cấu hình origin.<br>- Xem lại hành vi caching.<br>- Kiểm tra việc phân phối nội dung. | 20/10/2026 | 20/10/2026 | [FCJ Lab 000094](https://000094.awsfcaj.com/) |
| 4 | **Lab: Ứng dụng web sẵn sàng cao**<br>- Xem lại kiến trúc multi-AZ.<br>- Tìm hiểu cân bằng tải.<br>- Cấu hình hạ tầng ứng dụng.<br>- Xem lại khả năng chịu lỗi và mở rộng.<br>- Kiểm tra tính sẵn sàng của ứng dụng. | 21/10/2026 | 21/10/2026 | [FCJ Lab 000101](https://000101.awsfcaj.com/) |
| 5 | **Lab: VPC Peering**<br>- Chuẩn bị nhiều môi trường VPC.<br>- Cấu hình kết nối VPC peering.<br>- Cập nhật cấu hình định tuyến.<br>- Cấu hình quy tắc truy cập mạng.<br>- Kiểm tra kết nối giữa các VPC. | 22/10/2026 | 22/10/2026 | [FCJ Lab 000019](https://000019.awsfcaj.com/) |
| 6 | **Lab: VPC Flow Logs**<br>- Cấu hình VPC Flow Logs.<br>- Thu thập metadata lưu lượng mạng.<br>- Tìm hiểu nơi lưu log.<br>- Phân tích lưu lượng được chấp nhận và bị từ chối.<br>- Xem lại kỹ thuật xử lý sự cố. | 23/10/2026 | 23/10/2026 | [FCJ Lab 000074](https://000074.awsfcaj.com/) |

### Kết quả đạt được tuần 6
* **Kết nối mạng**
    * Xem định tuyến và cấu hình subnet như một hệ thống liên kết thay vì các thiết lập rời rạc trên console.
    * Thực hành cấu hình VPC peering và xem xét nhu cầu có tuyến hai chiều cùng quy tắc bảo mật phù hợp.
    * Nhận ra dải địa chỉ chồng lấn và việc peering không bắc cầu là ràng buộc khi thiết kế mạng.
* **Phân phối nội dung và tính sẵn sàng**
    * Tìm hiểu origin, hành vi cache của CloudFront và khác biệt giữa request đến origin với phản hồi từ cache.
    * Liên hệ cấu hình cache với độ mới của nội dung và tải ở origin, gồm lý do nội dung đã đổi có thể chưa hiện ngay.
    * Xem lại kiến trúc multi-AZ và vai trò của cân bằng tải, health check trong việc phân phối lưu lượng.
* **Quan sát mạng**
    * Làm việc với VPC Flow Logs và xem metadata của lưu lượng được chấp nhận và bị từ chối.
    * Học cách dùng bản ghi lưu lượng cùng route table và quy tắc bảo mật khi điều tra kết nối, đồng thời nhận ra flow log không chứa nội dung ứng dụng.
* **Nhìn lại và hạn chế**
    * Đã cấu hình peering hay distribution chưa chứng tỏ toàn bộ đường đi của lưu lượng hoạt động.
    * Tự khoanh vùng lỗi, kiểm thử tính sẵn sàng có kiểm soát và đo hiệu năng phân phối nội dung vẫn là mục tiêu tiếp theo.
