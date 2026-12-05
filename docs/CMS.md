# CMS website HEF

CMS chạy trong ứng dụng Next.js. Các trang công khai lấy dữ liệu qua service và Prisma. Admin và Manager có thể sửa các phần nội dung ở `/admin/pages`, quản lý danh mục ở `/admin/data` và cập nhật đầu trang, chân trang ở `/admin/settings`. Admin có thêm mục Tài khoản, Hộp thư và quyền thay đổi cấu trúc trang.

## Dữ liệu nằm ở đâu

| Loại                          | Nơi lưu                                               | Nội dung                                                                                               |
| ----------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Giao diện và giá trị mặc định | Mã nguồn, từ điển VI/EN và thư mục `public`           | Component, kiểu dáng, icon, ảnh mặc định và tên nút cố định                                            |
| Nội dung theo trang           | `pages.props` và `pages.seoProps`                     | Hero, nội dung giới thiệu, thứ tự và trạng thái hiển thị của các khối, SEO và ID được chọn từ danh mục |
| Cấu hình toàn website         | `site_settings.data`, bản ghi `public`                | Logo, tên thương hiệu, khẩu hiệu, menu, nút đầu trang, các nhóm liên kết và thông tin footer           |
| Tin tức                       | `news`, `news_contents`, `categories`                 | Bài viết, nội dung chi tiết, chuyên mục, trạng thái xuất bản                                           |
| Dự án                         | `projects`, `project_categories`                      | Hồ sơ dự án, chỉ số, ảnh, danh mục                                                                     |
| Đối tác và diễn giả           | `organizations`, `guests`                             | Tên, hình ảnh, thông tin hồ sơ, dữ liệu tái sử dụng giữa các trang                                     |
| Giải thưởng và hạng mục       | `awards`, `award_categories`, `_AwardToAwardCategory` | Các kỳ giải thưởng và danh mục hạng mục, có thể liên kết một hạng mục với nhiều kỳ                     |
| Yêu cầu liên hệ               | `contact_submissions`                                 | Mã tiếp nhận, thông tin người gửi, nội dung, thời điểm đồng ý chính sách và xử lý                      |
| Tài khoản CMS                 | `users`, `cms_sessions`                               | Vai trò `ADMIN` hoặc `MANAGER`, mật khẩu đã băm và phiên đăng nhập có thời hạn                          |

Hồ sơ đề cử có model `AwardNomination` sẵn trong schema. Biểu mẫu liên hệ hiện lưu theo loại yêu cầu vào `contact_submissions`. Cấu hình các phiên và gán diễn giả trên trang Diễn đàn tiếp tục sử dụng JSON của trang cùng ID diễn giả trong danh mục.

## Ví dụ JSON của một trang

`GET /api/pages/news` trả về các trường sau trong `data` cùng dữ liệu phân trang của tin tức.

```json
{
  "slug": "news",
  "name": "Tin tức & Báo chí",
  "title": "Tin tức và nghiên cứu",
  "isPublished": true,
  "seoProps": {
    "metaTitle": "Tin tức và nghiên cứu | HEF",
    "metaDescription": "Hoạt động và nghiên cứu kinh tế di sản."
  },
  "props": {
    "hero": {
      "order": 1,
      "isVisible": true,
      "badge": "Trung tâm tri thức",
      "title": "Tin tức và nghiên cứu",
      "description": "Cập nhật hoạt động và nghiên cứu mới nhất."
    },
    "featured_news": {
      "order": 2,
      "isVisible": true,
      "id": "news_feat_1"
    },
    "filter": {
      "order": 3,
      "isVisible": true,
      "categories": [{ "title": "Nghiên cứu", "ids": [2] }]
    }
  }
}
```

`props` là dữ liệu gốc trong PostgreSQL. API trả thêm danh sách `sections` theo `order` để dùng trong giao diện quản trị. Trang Tin tức đọc được cả định dạng tham chiếu cũ `"featured_news": "news_feat_1"`. Khối chọn ID của bản ghi trong danh mục thay vì lưu bản sao bài viết. Một số khối ghép, như Giải thưởng và Dự án trên trang chủ, dùng chung cấu hình `showcase`.

Các trang chuyên đề sử dụng template giao diện hiện có. Trang tự tạo, sau khi xuất bản, có route theo slug và template chung cho tiêu đề, mô tả, thẻ nội dung và liên kết. Nội dung chuỗi đi qua hệ thống VI/EN hiện có.

## Tạo database và tài khoản quản trị

Đặt `DATABASE_URL` trong `.env` theo `.env.example`. Với PostgreSQL mới, chạy:

```powershell
pnpm exec prisma migrate deploy
pnpm exec prisma generate
pnpm db:seed
```

Prisma dùng `src/prisma/migrations-postgresql`. Các migration MySQL trước đây nằm trong `src/prisma/migrations` để đối chiếu. Lệnh seed nạp dữ liệu mẫu vào PostgreSQL. Dữ liệu MySQL cần được nhập riêng nếu muốn sử dụng lại.

Khi dịch vụ PostgreSQL có cả đường dẫn qua pooler và đường dẫn trực tiếp, đặt `DATABASE_URL` cho Next.js và `DIRECT_URL` cho Prisma CLI. Đặt `SHADOW_DATABASE_URL` trỏ đến một database PostgreSQL riêng nếu dùng `prisma migrate dev` với tài khoản thiếu quyền tạo database.

Đặt `CMS_ADMIN_EMAIL` và `CMS_ADMIN_PASSWORD` trong môi trường khi cấp tài khoản. Mật khẩu yêu cầu tối thiểu 14 ký tự. Có thể đặt thêm `CMS_ADMIN_NAME`.

```powershell
pnpm cms:provision-admin
pnpm dev
```

Đăng nhập tại `/login`. Chạy lại lệnh cấp tài khoản với cùng email sẽ đổi mật khẩu và thu hồi các phiên cũ của tài khoản đó. Dữ liệu mẫu có thể nạp trên database phát triển mới bằng `pnpm db:seed`.

Đăng nhập CMS sử dụng tài khoản Admin hoặc Manager đã cấp trong PostgreSQL. Quá trình triển khai được mô tả trong [hướng dẫn Supabase và Vercel](DEPLOYMENT.md).

Vào **Tài khoản → Tạo tài khoản** bằng quyền Admin để cấp quyền Admin hoặc Manager. Admin có thể sửa thông tin, đổi quyền, đặt lại mật khẩu và tạm khóa tài khoản. Khi tạm khóa, đổi quyền, đổi email hoặc đặt lại mật khẩu, các phiên đăng nhập của tài khoản đó sẽ kết thúc. Chạy `pnpm exec prisma migrate deploy` trước khi đưa bản mới lên môi trường chạy.

Vào **Nhận diện website → Thương hiệu** để đổi logo, tên, màu chủ đạo, màu điểm nhấn, nền trang, nền thẻ, màu chữ và kiểu chữ tiêu đề hoặc nội dung. Khung xem trước cập nhật khi chỉnh. Bấm **Lưu cấu hình** để áp dụng trên website và bản xem trước các trang. **Dùng kiểu mặc định** khôi phục bảng màu và font. Các tab **Menu** và **Chân trang** quản lý liên kết và thông tin tương ứng. `GET /api/site-settings` trả về cấu hình công khai đang dùng.

## Kho ảnh Cloudinary

Đặt `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` và `CLOUDINARY_API_SECRET` trong `.env` khi chạy cục bộ hoặc trong Environment Variables trên Vercel, rồi khởi động lại hoặc triển khai lại. Lấy các giá trị trong phần API Keys của Cloudinary. [Hướng dẫn xác thực Cloudinary](https://cloudinary.com/documentation/image_upload_api_reference#authentication_methods)

Trong CMS, bấm **Thêm ảnh** hoặc **Đổi ảnh**, chọn tệp JPG, PNG, WebP hoặc GIF tối đa 4 MB rồi lưu phần nội dung đang sửa. **Xóa ảnh** gỡ ảnh khỏi nội dung đó. Các tệp đã tải nằm trong kho Cloudinary để những trang dùng chung ảnh vẫn hiển thị được.

## Viết bài và chọn nội dung lên trang

Vào **Danh mục → Bài viết** để tạo hoặc sửa bài. Trình soạn thảo hỗ trợ tiêu đề phụ, liên kết, danh sách, trích dẫn, bảng và ảnh trong bài. Bấm nút chèn ảnh trong thanh công cụ để tải ảnh qua Cloudinary. Bạn có thể thêm chú thích và mô tả cho từng ảnh. Ảnh bìa được quản lý ở ô riêng. Chọn **Đã xuất bản** để bài có thể xuất hiện trên website.

Đặt `NEXT_PUBLIC_CKEDITOR_LICENSE_KEY` khi triển khai để bật CKEditor. Chọn khóa thương mại hoặc dùng giá trị `GPL` nếu dự án đáp ứng điều kiện của giấy phép GPL. Khi chạy `pnpm dev`, CMS dùng chế độ GPL cho kiểm thử và phát triển cục bộ. [Giấy phép CKEditor](https://ckeditor.com/docs/ckeditor5/latest/getting-started/licensing/license-key-and-activation.html)

Vào **Trang**, chọn trang và phần cần sửa, rồi bật **Tự chọn mục hiển thị**. Tích vào mục cần đưa lên trang và xem kết quả trong khung xem trước trước khi lưu. Nếu bỏ hết dấu tích, danh sách sẽ trống. Tắt tùy chọn để dùng lại danh sách tự động. Ảnh thu nhỏ lấy từ ảnh bìa, chân dung hoặc logo trong Danh mục.

Đọc hướng dẫn của Prisma khi thêm lịch sử migration cho một cơ sở dữ liệu hiện có. [Prisma Migrate baselining](https://www.prisma.io/docs/orm/prisma-migrate/workflows/baselining)
