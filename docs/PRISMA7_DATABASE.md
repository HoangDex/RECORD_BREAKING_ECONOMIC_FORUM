# PostgreSQL và Prisma 7

Ứng dụng kết nối PostgreSQL qua `pg` và `@prisma/adapter-pg`. Next.js, seed, lệnh cấp tài khoản và kiểm tra sức khỏe dùng chung Prisma Client và connection pool trong `src/lib/prisma.ts`.

## Tạo database PostgreSQL cục bộ trên Windows

Dùng Node.js 22 và phiên bản pnpm ghi trong `package.json`. Các lệnh dưới đây dùng PostgreSQL 18 và cổng mặc định `5432`. Sửa đường dẫn và cổng theo bản cài đặt của bạn.

1. Kiểm tra dịch vụ Windows bằng PowerShell. Nếu dịch vụ đang dừng, chạy `Start-Service -Name postgresql-x64-18` trong PowerShell có quyền quản trị. Dùng đúng tên dịch vụ trả về trên máy bạn.

   ```powershell
   Get-Service -Name '*postgres*'
   & "C:\Program Files\PostgreSQL\18\bin\pg_isready.exe" -h 127.0.0.1 -p 5432
   ```

2. Khi PostgreSQL báo `accepting connections`, tạo database nếu tên này chưa tồn tại. Lệnh sẽ hỏi mật khẩu PostgreSQL của tài khoản `postgres`. Trong pgAdmin, có thể tạo cùng database từ **Databases → Create → Database**. [Tài liệu PostgreSQL về createdb](https://www.postgresql.org/docs/18/app-createdb.html)

   ```powershell
   & "C:\Program Files\PostgreSQL\18\bin\createdb.exe" -h 127.0.0.1 -p 5432 -U postgres -W heritage_economy_forum
   ```

3. Từ thư mục dự án, tạo `.env` nếu file chưa có và cài dependencies.

   ```powershell
   if (-not (Test-Path .env)) { Copy-Item .env.example .env }
   pnpm install --frozen-lockfile
   ```

4. Mở `.env` và thay mật khẩu trong `DATABASE_URL` bằng mật khẩu PostgreSQL. Tên database và cổng phải khớp với bước tạo database. Chỉ mã hóa URL phần mật khẩu nếu có ký tự đặc biệt, ví dụ `@` thành `%40`. Các biến đã đặt trong PowerShell được ưu tiên hơn giá trị trong `.env`.

   ```dotenv
   DATABASE_URL="postgresql://postgres:MAT_KHAU_POSTGRES@127.0.0.1:5432/heritage_economy_forum"
   DIRECT_URL=""
   ```

## Áp dụng migration và nạp seed

Chạy từng lệnh sau khi đã xác nhận `.env` trỏ đúng database. Nếu lệnh kiểm tra hoặc migration báo lỗi, xử lý lỗi đó trước khi seed.

```powershell
pnpm db:check --migration
pnpm exec prisma migrate deploy
pnpm db:check
pnpm db:seed
```

- `pnpm db:check --migration` kiểm tra kết nối dùng cho migration. `pnpm db:check` kiểm tra các bảng CMS qua kết nối của ứng dụng.
- `pnpm exec prisma migrate deploy` áp dụng các migration PostgreSQL có sẵn trong `src/prisma/migrations-postgresql`. Prisma 7 chạy seed ở bước riêng. [Migration với Prisma 7](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/development-and-production) · [Seed với Prisma 7](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/seeding)
- `pnpm db:seed` nạp 7 trang CMS và dữ liệu mẫu như bài viết, dự án, đối tác, diễn giả và giải thưởng. Dùng cho database phát triển, kiểm thử hoặc Preview mới. Chạy lại có thể ghi đè một số bản ghi mẫu đã biên tập, gồm dự án, đối tác, diễn giả và kỳ giải thưởng.
- Nếu Prisma Client chưa được sinh hoặc vừa đổi schema, chạy `pnpm prisma:generate`. Có thể mở `pnpm prisma:studio` để kiểm tra các bảng và dữ liệu.

Để đăng nhập CMS, điền `CMS_ADMIN_EMAIL` và `CMS_ADMIN_PASSWORD` với mật khẩu ít nhất 14 ký tự. Chạy `pnpm cms:provision-admin` để cấp tài khoản rồi chạy `pnpm dev`. Website mở ở `http://localhost:3000`, CMS ở `http://localhost:3000/login` và kiểm tra kết nối ở `http://localhost:3000/api/health`. [Hướng dẫn CMS](CMS.md)

## Supabase và migration mới

Khi dùng Supabase cho Vercel, lấy hai URL của cùng dự án trong **Connect**. Đặt Transaction pooler cổng `6543` vào `DATABASE_URL` cho ứng dụng. Đặt Session pooler cổng `5432` hoặc Direct connection vào `DIRECT_URL` để chạy migration. Sau khi điền URL, dùng lại thứ tự kiểm tra và migration ở trên. Seed chỉ khi cần tạo dữ liệu mẫu trên database mới. [Supabase với Prisma](https://supabase.com/docs/guides/database/prisma) · [Hướng dẫn triển khai HEF](DEPLOYMENT.md)

Model nằm trong `src/prisma/schema`. Khi đổi model và cần tạo migration mới, dùng `pnpm prisma:migrate --name ten_thay_doi` trên database phát triển. Nếu tài khoản PostgreSQL thiếu quyền tạo database, dùng `SHADOW_DATABASE_URL` trỏ đến một database riêng để Prisma đối chiếu schema. Migration MySQL cũ nằm trong `src/prisma/migrations` để tra cứu lịch sử. Nếu cần chuyển dữ liệu MySQL đã có, thực hiện nhập dữ liệu riêng.

## Khởi động lại cụm PostgreSQL cục bộ trên Windows

Nếu bạn đã tạo cụm riêng trong `.postgres-local/data` và dùng bản cấu hình cổng `5433`, khởi động cụm từ thư mục dự án. Đặt `DATABASE_URL` theo cổng và tên database của cụm này. [Tài liệu PostgreSQL về pg_ctl](https://www.postgresql.org/docs/18/app-pg-ctl.html)

```powershell
& "C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe" -D ".postgres-local/data" -l ".postgres-local/server.log" start
& "C:\Program Files\PostgreSQL\18\bin\pg_isready.exe" -h 127.0.0.1 -p 5433
pnpm dev
```

## Lỗi thường gặp

- **3D000 khi kiểm tra kết nối**. PostgreSQL đang phản hồi nhưng tên database trong URL chưa tồn tại. Tạo database hoặc sửa tên trong `DATABASE_URL` cho đúng. [Mã lỗi PostgreSQL](https://www.postgresql.org/docs/18/errcodes-appendix.html)
- **P2021 hoặc TableDoesNotExist khi seed**. Database còn thiếu bảng hoặc ứng dụng đang dùng URL khác với máy chạy migration. Đối chiếu `DATABASE_URL` với `DIRECT_URL`, rồi chạy lại `pnpm exec prisma migrate deploy` và `pnpm db:check`.
- **Không kết nối được PostgreSQL**. Kiểm tra dịch vụ, cổng, tên database và mật khẩu. Nếu vừa sửa `.env`, kiểm tra shell hiện tại có đang giữ giá trị cũ cho `DATABASE_URL` hoặc `DIRECT_URL` hay không.
