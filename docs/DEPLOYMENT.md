# Triển khai HEF với Supabase và Vercel

Supabase cung cấp PostgreSQL. Vercel chạy Next.js. Prisma truy cập database từ máy chủ và CMS quản lý đăng nhập bằng tài khoản Admin hoặc Manager. Dùng hai dự án Supabase riêng cho Preview và Production.

## 1. Tạo PostgreSQL trên Supabase

1. Tạo dự án Supabase Preview. Chuẩn bị dự án Production riêng khi lên lịch ra mắt. Lưu mật khẩu database trong trình quản lý mật khẩu.
2. Mở **Connect** trong dự án Supabase. Sao chép hai URL ở chế độ **Shared Pooler** hoặc dùng **Direct connection** cho migration nếu máy chạy migration truy cập được IPv6. Giữ đúng tên máy chủ và tên người dùng Supabase cung cấp.
3. Tắt **Data API** của dự án vì website truy cập PostgreSQL qua Prisma. Khi mở lại Data API cho ứng dụng khác, rà quyền truy cập và RLS trước khi đưa các bảng CMS ra API.

| Biến | URL lấy từ Supabase | Nơi đặt |
| --- | --- | --- |
| `DATABASE_URL` | **Transaction pooler** cổng `6543` với `pgbouncer=true` trên Vercel. Có thể dùng **Session pooler** ở máy chạy seed | Vercel và nơi kiểm tra DB hoặc cấp Admin |
| `DATABASE_SSL_CA_BASE64` | Nội dung chứng chỉ CA chính thức của Supabase, mã hóa Base64 | Vercel |
| `DIRECT_URL` | **Direct connection** hoặc **Session pooler** cổng `5432`. Session pooler dùng được trên IPv4 | Máy hoặc workflow chạy migration |
| `DATABASE_CONNECTION_LIMIT` | Bắt đầu với `2` cho mỗi tiến trình Vercel | Vercel Preview và Production |

Thay các giá trị trong ngoặc nhọn bằng thông tin **Connect**. Mã hóa URL các ký tự đặc biệt trong mật khẩu như `@`, `#`, `%` hoặc `/`.

```dotenv
DATABASE_URL="postgresql://postgres.<project-ref>:<encoded-password>@<pooler-host>:6543/postgres?pgbouncer=true"
DATABASE_SSL_CA_BASE64="<supabase-ca-base64>"
DATABASE_CONNECTION_LIMIT=2
```

Trên máy chạy migration, đặt `DIRECT_URL` thành URL Session pooler với `sslmode=verify-full` và `sslrootcert` trỏ đến chứng chỉ CA đã tải. `DATABASE_URL` có thể dùng cùng URL này để chạy seed. `pnpm db:check` và Prisma CLI ưu tiên biến môi trường đã đặt trong shell, rồi đọc `.env`. [Chứng chỉ SSL Supabase](https://supabase.com/docs/guides/platform/ssl-enforcement)

[Kết nối PostgreSQL Supabase](https://supabase.com/docs/guides/database/connecting-to-postgres) · [Supabase với Prisma](https://supabase.com/docs/guides/database/prisma) · [Bảo vệ Data API](https://supabase.com/docs/guides/api/securing-your-api)

## 2. Chạy migration và chuẩn bị dữ liệu

Trên Preview, dùng Node.js 22 và phiên bản pnpm trong `package.json`.

```powershell
pnpm install --frozen-lockfile
pnpm db:check --migration
pnpm exec prisma migrate deploy
pnpm db:check
```

Để mở website từ máy, chạy `pnpm dev`, vào `http://localhost:3000` và kiểm tra `http://localhost:3000/api/health` trả mã 200. Mở **Table Editor** trong dự án Supabase để xem các bảng đã tạo.

Với Preview mới, chạy `pnpm db:seed` để nạp dữ liệu mẫu. Lệnh chạy trên máy bạn nhưng ghi trực tiếp vào Supabase khi `DATABASE_URL` trỏ tới Supabase. Nếu có dữ liệu thật trên MySQL hoặc PostgreSQL cũ, nhập riêng và đối chiếu số lượng, slug, ảnh, bản nháp và vai trò. Trước khi mở Production, chuẩn bị dữ liệu đã duyệt cho bảy trang và các danh mục. Nếu khởi tạo từ dữ liệu mẫu trên database mới, thay nội dung mẫu khi bản triển khai còn ở chế độ riêng tư.

Đặt `CMS_ADMIN_EMAIL` và `CMS_ADMIN_PASSWORD` trong môi trường riêng khi cấp tài khoản. Mật khẩu cần tối thiểu 14 ký tự. Chạy `pnpm cms:provision-admin`. Chạy lại với cùng email sẽ cấp lại mật khẩu và thu hồi phiên của tài khoản đó. Xóa biến mật khẩu sau khi cấp. Tạo Manager từ **CMS → Tài khoản** bằng quyền Admin.

Khi repo lên GitHub, vào **Settings → Environments**, tạo `preview` và `production`, đặt hai Secrets `DATABASE_URL` và `DIRECT_URL` cho từng môi trường. Chạy **Actions → Supabase migrations → Run workflow** và chọn đúng môi trường. Workflow xác nhận kết nối, áp dụng migration và kiểm tra các bảng CMS. Trước migration Production, sao lưu database và xác nhận có thể khôi phục.

[Prisma Migrate trên staging và production](https://www.prisma.io/docs/orm/v7/prisma-client/deployment/deploy-database-changes-with-prisma-migrate)

## 3. Kết nối Vercel và phát hành

1. Đưa mã, `pnpm-lock.yaml`, các workflow và thư mục `src/prisma/migrations-postgresql` lên nhánh Preview. Import repo vào Vercel, chọn **Next.js**, Root Directory là thư mục có `package.json` và Node.js **22.x**.
2. Đặt `ENABLE_EXPERIMENTAL_COREPACK=1` trong **Settings → Environment Variables** để Vercel dùng phiên bản pnpm trong `package.json`. Đối chiếu Node và pnpm trong build log.
3. Đặt `DATABASE_URL`, `DATABASE_SSL_CA_BASE64` và `DATABASE_CONNECTION_LIMIT` cho Preview. Dùng mẫu ở bước 1 để chuỗi kết nối trên Vercel đọc CA từ biến môi trường. Để soạn bài và tải ảnh, đặt `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` và `NEXT_PUBLIC_CKEDITOR_LICENSE_KEY`. Đặt các giá trị Production theo dự án Supabase và kho ảnh thật. Khóa CKEditor có giá trị `GPL` khi dự án đáp ứng điều kiện GPL.
4. Vercel chạy `pnpm build:release` từ `vercel.json`. Nếu dashboard ghi đè Build Command, đặt cùng lệnh. Build kiểm tra kết nối và schema CMS. Migration được chạy ở bước 2.
5. Dùng URL Preview để kiểm tra các ca trong [Kế hoạch kiểm thử CMS](CMS_TEST_PLAN.md), đặc biệt là tài khoản Manager, xem trước, đổi icon, chọn mục hiển thị, lưu và mở lại bài có ảnh.
6. Chạy migration Production và đưa dữ liệu đã duyệt vào đúng database. Deploy với biến môi trường Production rồi kiểm tra `/api/health`, đăng nhập, bài viết công khai và form liên hệ trên domain thật.

Để lấy giá trị `DATABASE_SSL_CA_BASE64`, tải chứng chỉ CA từ **Supabase → Database Settings → SSL Configuration**. Nếu đã lưu chứng chỉ tại đường dẫn dưới đây, chép giá trị vào clipboard bằng PowerShell và dán vào Vercel.

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes((Resolve-Path ".postgres-local/supabase-prod-ca-2021.crt").Path)) | Set-Clipboard
```

Khi website đã triển khai, Vercel kết nối tới Supabase bằng các biến trên Vercel. Máy cá nhân chỉ cần thiết khi bạn chạy lệnh quản trị từ máy đó.

```powershell
$env:SMOKE_BASE_URL = "https://<preview-deployment>.vercel.app"
pnpm test:smoke
Remove-Item Env:SMOKE_BASE_URL
```

Nếu Preview bật Deployment Protection, chạy smoke test cục bộ và dùng phiên Vercel đã đăng nhập để nghiệm thu Preview.

[Vercel Preview và Production](https://vercel.com/docs/deployments/environments) · [Vercel Corepack](https://vercel.com/docs/builds/configure-a-build) · [Giấy phép CKEditor](https://ckeditor.com/docs/ckeditor5/latest/getting-started/licensing/license-key-and-activation.html)

## 4. Vận hành

- Theo dõi `GET /api/health`. Mã `200` cho biết PostgreSQL phản hồi, mã `503` dùng để phát cảnh báo. Theo dõi lỗi Vercel và số kết nối Supabase.
- Bật giới hạn lượt gửi cho `POST /login`, `POST /contact` và `POST /api/translate` qua Vercel Firewall nếu gói hỗ trợ, hoặc dùng cơ chế chống gửi rác tương đương trước khi mở form ra công khai. Kiểm tra lại luồng đăng nhập và gửi form sau khi bật.
- Giữ đường quay về deployment trước. Rollback mã trên Vercel và khôi phục PostgreSQL là hai thao tác riêng. Kiểm tra mã cũ có tương thích schema mới trước khi rollback.
- Khi `pnpm db:check` báo thiếu bảng, chạy migration ở đúng dự án. Nếu kết nối lỗi, đối chiếu project ref, người dùng, mật khẩu đã mã hóa URL, SSL và quyền mạng. Nếu migration lỗi với transaction pooler, dùng URL cổng `5432` cho `DIRECT_URL`.

[Vercel Firewall](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) · [Vercel Instant Rollback](https://vercel.com/docs/instant-rollback)
