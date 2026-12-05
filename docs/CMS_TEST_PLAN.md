# Kế hoạch kiểm thử HEF CMS

Phạm vi gồm website giới thiệu thương hiệu và quản trị nội dung với Admin/Manager. Dùng PostgreSQL riêng cho CI và Supabase Preview riêng để kiểm tra Cloudinary và hành vi trên Vercel.

## Đã có trong repo

- `pnpm test` kiểm tra cấu hình cũ, đổi icon và icon dự phòng, chọn nội dung, HTML và Markdown của bài viết, phiên chờ diễn giả, dữ liệu tài khoản và liên kết tham gia.
- `pnpm test:smoke` kiểm tra Next.js đã build, PostgreSQL, 7 trang công khai, route kỳ diễn đàn, nhận diện và chặn khách vào CMS. Nếu đặt `SMOKE_BASE_URL`, lệnh gửi các yêu cầu đọc tới bản triển khai.
- `pnpm test:e2e` đăng nhập CMS qua trình duyệt, xem bản nháp, lưu hoặc xóa rồi mở lại web để đối chiếu. Bộ test có ca kiểm tra từng khối xem trước của 7 trang, cập nhật tiêu đề, xóa CTA và chỉ số, quản lý câu hỏi, dự án, đối tác, phiên và diễn giả, CKEditor, kỳ và hạng mục giải thưởng, đề cử, logo, màu, icon và chân trang.
- Workflow **CMS checks** chạy lint, typecheck, quy tắc CMS, unit test, audit phụ thuộc, migration, build, smoke test và Playwright trên PostgreSQL tạm.

## Chạy Playwright trên máy

Tạo database PostgreSQL trống dùng riêng cho mỗi lượt kiểm thử, ví dụ `hef_e2e`. Bộ test sửa và xóa bản ghi thật trong database đó.

```powershell
$env:DATABASE_URL = "postgresql://postgres:MAT_KHAU_LOCAL@127.0.0.1:5432/hef_e2e"
$env:DIRECT_URL = $env:DATABASE_URL
$env:CMS_E2E_DATABASE_URL = $env:DATABASE_URL
$env:CMS_E2E_EMAIL = "cms-e2e@example.test"
$env:CMS_E2E_PASSWORD = [guid]::NewGuid().ToString()
$env:CMS_ADMIN_EMAIL = $env:CMS_E2E_EMAIL
$env:CMS_ADMIN_PASSWORD = $env:CMS_E2E_PASSWORD
$env:NEXT_PUBLIC_CKEDITOR_LICENSE_KEY = "GPL"

pnpm exec prisma migrate deploy
pnpm db:seed
pnpm cms:provision-admin
pnpm exec playwright install chromium
pnpm build:release
pnpm test:e2e
```

`GPL` ở đây là cấu hình bật trình soạn thảo trong môi trường thử. Trên bản triển khai, dùng cấu hình giấy phép CKEditor của dự án. Nếu máy đã có Chrome, đặt `CMS_E2E_BROWSER=chrome` để dùng Chrome trên máy. Kết quả lỗi và trace nằm trong `test-results`.

## Giai đoạn 1 – Nghiệm thu trên Preview

| Mã | Phạm vi | Ca cần chạy và kết quả cần thấy |
| --- | --- | --- |
| CMS-01 | Trang chủ | Sửa hero, trụ cột, bài nổi bật và đối tác. Xem trước khi lưu, tải lại trang, đối chiếu lựa chọn đã lưu. |
| CMS-02 | Giới thiệu | Sửa sứ mệnh, ảnh và nhân sự. Ẩn một thành viên, đối chiếu trang tổng quan và trang riêng của Hội đồng hoặc Ban điều hành. |
| CMS-03 | Diễn đàn | Tạo phiên chưa gắn kỳ, thêm vào kỳ, lưu khi chưa có diễn giả, rồi bổ sung diễn giả có ảnh. Kiểm tra hai URL /forum, /forum/2026 và nút kéo về phiên. |
| CMS-04 | Giải thưởng | Đổi hạng mục, icon, quy chế và danh sách đề cử. Kiểm tra nút tải tệp và hộp chi tiết. |
| CMS-05 | Dự án | Tạo bản ghi, chỉnh ảnh và phân loại. Chọn hiện hoặc ẩn trong danh sách. Kiểm tra tìm kiếm, lọc và trang chi tiết. |
| CMS-06 | Tin tức | CKEditor tạo bài nháp, chèn tiêu đề, bảng, ảnh và chú thích. Lưu, mở lại, xuất bản, chọn tin nổi bật rồi lưu trữ. Kiểm tra trang chi tiết, ảnh bìa và bài Markdown cũ. |
| CMS-07 | Liên hệ | Bấm từng link Tham gia, kiểm tra lựa chọn tự điền. Gửi dữ liệu thử, đối chiếu mã yêu cầu trong Hộp thư và đánh dấu đã xử lý. |
| CMS-08 | Nhận diện và icon | Đổi logo, font, màu, icon menu và footer. Kiểm tra preview trước khi lưu và toàn bộ site sau khi tải lại. Thử từ khóa tìm icon tiếng Việt, xóa icon và khôi phục kiểu mặc định. |
| CMS-09 | Danh mục | Tạo, đọc, sửa và xóa thử tin, dự án, phân loại, tổ chức, diễn giả, phiên, giải thưởng và hạng mục. Thử ảnh sai định dạng, slug trùng, mục đang được dùng và danh sách trống. |
| CMS-10 | Tài khoản | Admin tạo Manager, đổi vai trò, đặt lại mật khẩu, khóa và mở khóa. Phiên cũ phải hết hiệu lực sau thay đổi liên quan. Manager chỉnh được nội dung và danh mục. Kiểm tra Manager bị chặn ở Tài khoản, Hộp thư và API dành cho Admin. |
| CMS-11 | Thiết bị và ngôn ngữ | Duyệt 7 trang trên desktop và mobile. Thử chuyển VI/EN, tên riêng, label, CTA, tab, modal, ảnh tải lỗi và trạng thái mất kết nối. |

Ở mỗi ca lưu, kiểm tra trạng thái nháp trong preview và trạng thái đã lưu sau khi tải lại. Dọn ảnh và tài khoản thử ở cuối phiên.

## Mở rộng kiểm thử tự động

1. Bổ sung quyền Manager ở các biểu mẫu và API, ca tài khoản bị khóa, thao tác bị từ chối khi mục còn được tham chiếu và dữ liệu viết trước khi có CMS.
2. Bổ sung kiểm tra chi tiết các biến thể nội dung trong bảng, gồm ảnh trong CKEditor, font, modals và thao tác đổi ngôn ngữ.
3. Kiểm tra upload thật trên Vercel Preview với Cloudinary, từ nút tải ảnh đến ảnh hiển thị sau khi tải lại. Kiểm thử trình duyệt cục bộ dùng đường dẫn ảnh có sẵn trong repo.
4. Bổ sung mobile và một trình duyệt khác trước khi phát hành.

## Tiêu chí nghiệm thu

CI qua lint, typecheck, unit test, migration, build và smoke. Trước khi chuyển domain, chạy CMS-01 đến CMS-11 trên Preview với dữ liệu đã duyệt. Ghi người kiểm tra, URL, commit, kết quả và lỗi còn lại. Sau deploy, xác nhận lại health, đăng nhập, bài viết công khai và form liên hệ.
