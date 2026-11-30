# Báo cáo thực tập: Bản đồ sự cố cộng đồng trên AWS Serverless

Website Hugo song ngữ, dùng giao diện của [fcj-workshop-template](https://github.com/thienluhoan/fcj-workshop-template).
Nội dung dự án được viết mới, không dùng chữ hay ảnh minh hoạ của workshop mẫu.

`*.vi.md` là tiếng Việt, `*.md` là tiếng Anh.

## Việc cần làm trước khi nộp
- [ ] Thông tin sinh viên (trang chủ, cả 2 ngôn ngữ)
- [ ] Worklog: đã đưa nội dung của bạn vào. Đối chiếu với việc đã làm thật; cập nhật tuần 12 (chưa diễn ra khi soạn)
- [ ] Sửa link `000200` (không truy cập được) và `000101` (bài AWS Service Screener, không khớp tên lab); sửa cả trong file LaTeX
- [ ] Tự viết 3 blog, đăng lên AWS Study Group, dán link (hiện chỉ có dàn ý)
- [ ] Tối thiểu 3 sự kiện, có ảnh check-in rõ mặt
- [ ] Tự đánh giá, chia sẻ và góp ý
- [ ] Timeline thực tế trong Proposal (mục 5)
- [x] Dự toán trên AWS Pricing Calculator: đã có link và ảnh (link hết hạn sau 1 năm). Còn phải xác nhận giá ReverseGeocode có lưu kết quả ở Singapore; chưa tính CloudFront, SNS, EventBridge Scheduler
- [x] Ảnh AWS Console: 24 ảnh trong `static/images/console` (đã cắt và che). Chưa có: điều kiện đường dẫn của `rate-reports`, chi tiết luật lifecycle
- [x] Video demo
- [ ] Phần "Công cụ hỗ trợ" trong Workshop 5.1: ghi đúng phần bạn tự làm
- [ ] Tự vẽ lại hoặc rà soát sơ đồ kiến trúc, xuất file `.xml` (draw.io) để nộp cho nhóm
- [ ] File summary `.md` của nhóm trên FCAJ Submission
- [ ] Đổi `baseURL` trong `config.toml`
- [ ] Xoá các khung "CẦN BẠN TỰ ĐIỀN"

## Chưa được kiểm chứng
- `static/attachments/scripts/deploy.mjs` mới chạy giả lập (`DRY_RUN=1`), chưa chạy lại trên tài khoản AWS trống.
- `static/attachments/iam/deployer-policy.json` được suy ra từ script, chưa thử; không có quyền xoá.
- Các bước Console chưa được làm thử.

## Sơ đồ cần rà soát
- Chưa vẽ đường CloudWatch alarm → SNS.
- "Users" bên phải thực tế là người kiểm duyệt nhận email.
- AWS Budgets của bản demo là cảnh báo đã có sẵn trong tài khoản.

## Bảo mật
`static/attachments/frontend/config.js` để trống API key. Đừng chép đè bằng `frontend/config.js` ở thư mục dự án.

## Xem thử
Cần Hugo Extended 0.134.3 (cùng bản với workflow GitHub). Đã build và kiểm tra trên máy ngày 28/11/2026. Giữ `defaultContentLanguage = "en"`; tiếng Việt ở `/vi/`.

```powershell
hugo server
```
