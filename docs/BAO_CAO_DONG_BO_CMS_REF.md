# Báo cáo đồng bộ CMS và website REF

Ngày 15/12/2026. Phạm vi gồm 7 trang chính, các trang chi tiết liên quan, bản xem trước CMS và nhận diện trên website, trang đăng nhập và khu quản trị.

## Kết luận

Nhận diện dùng chung một cấu hình lưu trong PostgreSQL. Logo, tên thương hiệu, tên viết tắt, khẩu hiệu, màu, font và biểu tượng tab được lấy từ cấu hình này theo vị trí sử dụng. Bảy trang chính dùng chung thành phần hiển thị giữa bản xem trước và website công khai. Đợt sửa tiếp theo bổ sung lưu có kiểm tra phiên bản, lịch theo năm, xem trước toàn trang và các tùy chọn biên tập trong bảng bên dưới.

## Nhận diện website

| Thiết lập trong CMS | Nơi áp dụng |
| --- | --- |
| Logo, kiểu chỉ có biểu tượng hoặc ảnh đã có chữ, kích cỡ 75–200% | Đầu trang, chân trang, đăng nhập và biểu tượng gọn trong thanh quản trị. Logo thu gọn ưu tiên ảnh ở trường **Biểu tượng tab và CMS** nếu đã chọn. |
| Biểu tượng tab và CMS | Tab trình duyệt của website, trang đăng nhập và quản trị. Khi bỏ trống, tab dùng biểu tượng REF mặc định. |
| Tên chính, tên tiếng Việt, tên viết tắt | Cụm logo theo chế độ hiển thị, tiêu đề mặc định website, tên khu quản trị, tiêu đề đăng nhập, trang Hội đồng, Ban Điều hành và tiêu đề kỳ diễn đàn theo năm. Tên ngắn dùng trong các vị trí quản trị nhỏ. |
| Khẩu hiệu | Chân trang website và phần mô tả trên thẻ đăng nhập. |
| Màu chủ đạo, điểm nhấn, nền trang, nền thẻ, màu chữ, font nội dung và tiêu đề | Cùng bộ biến giao diện cho website, đăng nhập, CMS và khu xem trước nhận diện. Hộp thư và phần gán diễn giả đã chuyển sang dùng màu giao diện chung. Màu được giữ đúng sau khi lưu kể cả khi trùng bảng màu của phiên bản cũ. |
| Tiêu đề, mô tả và ảnh chia sẻ mặc định | Metadata website theo cấu hình chung và nội dung từng trang. Admin và đăng nhập có tiêu đề theo thương hiệu và chức năng. |
| Menu, nút đầu trang và các nhóm chân trang | Đầu trang và chân trang công khai. Liên kết Tham gia mở đúng form và chọn sẵn loại yêu cầu. |

Ở chế độ logo có sẵn chữ, chữ trên logo đi theo file ảnh. Các trường tên trong CMS điều khiển nhãn, tiêu đề và nội dung được hiển thị riêng dưới dạng văn bản.

Khi bấm **Lưu cấu hình**, hệ thống cập nhật dữ liệu và làm mới bộ nhớ đệm của layout. Dữ liệu bổ sung nằm trong JSON cấu hình hiện có nên tương thích với bản ghi cũ. **Xem trước nhận diện** có mẫu logo website, biểu tượng trong thanh quản trị và thẻ đăng nhập để so trước khi lưu. [Cấu hình và thao tác lưu](../src/features/site-settings/actions/site-settings.actions.ts) · [Layout dùng chung](../src/app/layout.tsx) · [Logo dùng chung](../src/components/icons/brand-logo.tsx)

## Đối chiếu theo trang

| Trang | Phạm vi đối chiếu |
| --- | --- |
| Trang chủ | Nội dung đầu trang, nút, chỉ số, biểu tượng, danh sách được chọn và nhóm logo. Xóa toàn bộ nút hoặc chỉ số được giữ đúng trạng thái trống. |
| Giới thiệu, Hội đồng và Ban điều hành | Nội dung banner, nhãn giá trị, hồ sơ nhân sự, chọn ẩn và nhóm logo. CMS có thêm trường trạng thái cơ cấu tổ chức và ngày áp dụng ở banner. Để trống ngày để ẩn dòng đó. |
| Diễn đàn | Lưu ý đầu trang và công tắc hiển thị, timeline, FAQ, kỳ phiên, diễn giả, tài liệu tải về và nhóm logo. Phiên trống có thông báo khi thiếu diễn giả. |
| Giải thưởng | Nội dung chính, kỳ giải thưởng, hạng mục, đề cử và cách chọn dữ liệu xuất hiện. |
| Mô hình và Dự án | Nội dung đầu trang, phân loại và bản ghi dự án, danh sách hiển thị, chi tiết và hành vi khi xóa dự án đã chọn. |
| Tin tức và bài viết | Nội dung đầu trang, CMS Jodit, quy trình xuất bản, lưu trữ, xóa, ảnh và video. Xem trước bài dùng phần tiêu đề và nội dung của trang bài công khai. Các ô bên phải bài viết có thể đổi tiêu đề, ảnh, đích liên kết và bật tắt ở **Nhận diện website → Quảng bá bài viết**. |
| Liên hệ | Nội dung đầu trang, FAQ và liên kết gửi yêu cầu với lựa chọn được điền sẵn. |

Các trang chính và bản xem trước gọi cùng `CmsPageContent`. Các thao tác tạo hoặc chọn trong Danh mục quyết định bản ghi nào xuất hiện trong các khối dùng dữ liệu động. [Trình hiển thị các trang](../src/features/pages/components/cms-page-content.tsx) · [Trình soạn bài](../src/features/news/components/news-editor-form.tsx)

Các thao tác lưu khối nội dung từ CMS hết hạn dữ liệu công khai và làm mới các đường dẫn liên quan trước khi báo lưu thành công. Hộp thư đọc yêu cầu khách gửi từ trang Liên hệ. Các trang Tài khoản và Hộp thư yêu cầu quyền Admin. Manager có quyền biên tập nội dung và dùng cấu hình nhận diện. [Thao tác lưu khối](../src/features/pages/actions/page.actions.ts) · [Quản lý tài khoản](../src/features/auth/actions/cms-account.actions.ts)

## Các mục đã xử lý theo báo cáo

| Mục | Thay đổi | Cách sử dụng |
| --- | --- | --- |
| Lịch kỳ diễn đàn | Mỗi năm có ngày giờ, địa điểm, tên đơn vị và website tổ chức riêng. Giao diện và dữ liệu sự kiện đọc cùng thông tin. Dữ liệu sự kiện được tạo khi đã nhập ngày bắt đầu. | Trong **Trang → Diễn đàn → Đầu trang**, mở **Lịch và lưu ý** để chỉnh lịch, thêm kỳ theo năm và chọn kỳ hiện trên trang chính. Danh mục phiên dùng chung danh sách kỳ. |
| Tránh ghi đè nhận diện | Lưu theo phiên bản của dữ liệu lúc mở biểu mẫu. Nếu phiên khác đã lưu, CMS báo xung đột và giữ các trường đang nhập. | Mở cấu hình mới nhất trong tab khác để đối chiếu, hoặc tải lại biểu mẫu sau khi xác nhận bỏ thay đổi chưa lưu. |
| Xem trước toàn trang | Dùng đầu trang, chân trang và toàn bộ khối của website. Bản xem ghép thay đổi chưa lưu của khối đang chỉnh. Bài viết nháp có cột tin liên quan và quảng bá theo bài. | Bấm **Toàn trang** trong khung xem trước hoặc **Xem trước bài viết** trong trình soạn bài. Có thể chọn khung máy tính hoặc điện thoại ở bản xem trước trang. |
| Trường ảnh và màu giao diện cũ | Các đầu trang hỗ trợ ảnh nền theo cấu hình khối, kể cả dữ liệu chưa từng lưu ảnh. Ảnh trụ cột và ô nội dung dùng trường theo loại khối. Biểu mẫu cũ dùng màu chủ đạo, nền và viền từ bộ nhận diện. | Mở khối cần chỉnh và tìm **Ảnh nền** hoặc **Ảnh minh họa** trong trình biên tập. |
| Tùy chỉnh nhận diện | Tách tỷ lệ logo gọn trong CMS khỏi logo chính. Bổ sung lựa chọn Georgia và font thương hiệu WOFF2. | Trong **Nhận diện website → Thương hiệu**, chỉnh kích cỡ hoặc nhập đường dẫn WOFF2 và chọn font thương hiệu cho nội dung hoặc tiêu đề. |
| Quảng bá theo bài | Cho phép kế thừa bộ quảng bá chung hoặc chỉnh riêng từng bài. Mỗi bộ có tối đa 8 ô với kiểu hiển thị, ảnh, liên kết và trạng thái riêng. Có chế độ hiện đủ các ô đã bật trên bài ngắn. | Trong **Nhận diện website → Quảng bá bài viết**, chọn bài cần chỉnh. Bấm **Dùng lại cấu hình chung** để bỏ bản riêng. |

Thay đổi cấu hình được lưu trong JSON hiện có, dùng cột thời điểm cập nhật sẵn có để kiểm tra xung đột. Bố cục và thứ tự khối giữ theo quy định của từng trang. Các form trong bản xem trước được chặn gửi dữ liệu. [Lưu nhận diện](../src/features/site-settings/actions/site-settings.actions.ts) · [Lịch từng kỳ](../src/features/forum/repositories/forum-edition.repository.ts) · [Xem trước](../src/features/pages/actions/section-preview.actions.ts)

## Kiểm thử đợt sửa theo báo cáo

- Kiểm thử logic đạt 12/12.
- Build production thành công. Các kiểm thử trọng điểm về xem trước nháp, lưu đồng thời, lịch theo năm, Jodit và quảng bá theo bài đã đạt trên PostgreSQL thử riêng.
- Đã xác minh 37 kịch bản Playwright trên bản build production. Lượt chạy toàn bộ đạt 36/37. Kịch bản logo còn lại dùng tên trường cũ trùng cả hai thanh kích cỡ, sau khi sửa bộ chọn đã chạy lại đạt và xác minh tỷ lệ riêng của logo website và logo gọn trong CMS.

Kết quả dùng PostgreSQL local. Bản cập nhật chưa triển khai lên Vercel.

## Kết quả đợt rà soát trước

- Build production bằng `pnpm build:release` thành công trên PostgreSQL local.
- `pnpm test` đạt 10/10. Lint các mô-đun nhận diện và luồng lưu đã sửa đạt.
- Toàn bộ bộ Playwright đạt 33/33 trên bản build production, gồm lấy bản xem trước của 7 trang, lưu nội dung ra web, xóa hồ sơ đề cử, nhận diện cả ba khu vực, quảng bá, bài viết Jodit và gửi yêu cầu vào Hộp thư.
- Bản build cuối đạt 5/5 lượt kiểm thử lại, gồm tên thương hiệu ở các trang con, màu Hộp thư, lưu đúng bảng màu từng là màu mặc định, quảng bá ở màn hình lớn và nhỏ, xóa đề cử và nhận liên hệ.

Kiểm thử chạy trên Chrome với database PostgreSQL thử riêng. Upload tài liệu dùng phản hồi Cloudinary mô phỏng và kiểm chứng tệp tải được qua trình duyệt. Kết nối Supabase, Cloudinary và luồng chạy trên Vercel cần đối chiếu khi triển khai bản live. [Kịch bản kiểm thử CMS](../tests/e2e/cms-sync.spec.ts) · [Cấu hình môi trường thử](../playwright.config.ts)
