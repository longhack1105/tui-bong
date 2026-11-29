# Túi Bóng — website bán túi nilon & đồ dùng một lần

Next.js 15 (App Router) + TypeScript + Tailwind CSS 4 + Prisma + MariaDB.
Trang quản trị nằm ở `/admin`, đăng nhập bằng tài khoản lưu trong MariaDB, phiên đăng nhập có thể thu hồi từng thiết bị.

## Kiến trúc triển khai (phương án B)

| Thành phần | Công nghệ | Vai trò |
|---|---|---|
| `caddy` | Caddy 2 | Nhận 80/443, tự lấy chứng chỉ HTTPS, reverse proxy |
| `app` | Next.js 15 | Website + `/admin` |
| `db` | MariaDB 11.4 | Dữ liệu, không mở port ra ngoài |

Cả ba chạy trong một VM Oracle Cloud Always Free (home region Singapore).

## Chạy local

Yêu cầu: Node.js 22+, MariaDB (XAMPP/Laragon đều có sẵn).

### 1. Chạy lần đầu (máy mới, DB còn trống)

Bật MariaDB trước, rồi:

```powershell
cp .env.example .env        # sửa DATABASE_URL, ADMIN_USERNAME, ADMIN_PASSWORD
npm install
npx prisma migrate dev --name init   # tạo database + bảng users, sessions
npm run db:seed                      # tạo tài khoản ADMIN đầu tiên
npm run dev                          # http://localhost:3000/admin
```

Đăng nhập bằng `ADMIN_USERNAME` / `ADMIN_PASSWORD` trong `.env`.

XAMPP mặc định root không mật khẩu, `DATABASE_URL` dạng `mysql://root:@127.0.0.1:3306/tui_bong`.
`migrate dev` tự tạo database `tui_bong`; nếu tạo tay thì dùng charset `utf8mb4` / collation `utf8mb4_unicode_ci`.

MariaDB cài bằng `winget install -e --id MariaDB.Server` có thể **chưa đăng ký service**. Đăng ký một lần bằng PowerShell Administrator:

```powershell
& "C:\Program Files\MariaDB 13.1\bin\mysqld.exe" --install MariaDB --defaults-file="C:\Program Files\MariaDB 13.1\data\my.ini"
Start-Service MariaDB
```

### 2. Mỗi lần test (hằng ngày)

```powershell
cd E:\Files\project\tui-bong
Get-Service MariaDB        # phải là Running; nếu Stopped: Start-Service MariaDB (Stop-Service MariaDB)
npm run dev
```

Không cần chạy lại `migrate` hay `seed` — dữ liệu đã nằm trong DB.

| Vừa thay đổi gì | Phải chạy thêm |
|---|---|
| giao diện, logic, CSS | không gì cả |
| `.env` | `Ctrl+C` rồi `npm run dev` lại (Next chỉ đọc `.env` lúc khởi động) |
| xoá `node_modules` | `npm install` |
| `prisma/schema.prisma` | xem mục 3 |

### 3. Sau khi sửa DB (`prisma/schema.prisma`)

```powershell
npx prisma migrate dev --name mo_ta_thay_doi
npm run dev
```

- Lệnh này tạo file migration mới trong `prisma/migrations/`, áp vào DB và generate lại Prisma Client. Đặt tên ngắn gọn mô tả thay đổi (`add_phone`, `user_avatar`…), **đừng** dùng lại `init`.
- **Không** chạy lại `db:seed`: dữ liệu cũ (tài khoản, phiên) giữ nguyên.
- Nếu Prisma báo *drift* (DB khác migration), xử lý bằng `npx prisma migrate reset` — lệnh này **xoá sạch database**, chạy lại toàn bộ migration, sau đó phải `npm run db:seed` để tạo lại admin.
- Xoá tay database rồi muốn dựng lại: `npx prisma migrate dev` + `npm run db:seed`.
- Trên server production chỉ dùng `prisma migrate deploy` (không dùng `migrate dev`), và **không** seed tự động.

## Triển khai lên Oracle Cloud Always Free

### 1. Tạo tài khoản và máy

1. Đăng ký tại cloud.oracle.com, **chọn home region Singapore** (region gắn với tài khoản, không đổi được sau này).
2. Compute → Instances → Create instance:
   - Image: Ubuntu 24.04
   - Shape: `VM.Standard.A1.Flex`, 4 OCPU / 24 GB (luôn miễn phí)
   - Boot volume: 100–200 GB
   - Tải lên SSH public key
3. Nếu báo *Out of capacity*, đổi Availability Domain hoặc thử lại vài giờ sau.

### 2. Mở port

Hai lớp phải mở, thiếu một lớp là Caddy không lấy được chứng chỉ:

- **Lớp VCN**: Networking → VCN → Security Lists → Default Security List → Add Ingress Rule: `0.0.0.0/0` TCP `80`, sau đó `443`.
- **Lớp firewall trong máy** (Ubuntu trên OCI dùng iptables):

```bash
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT
sudo netfilter-persistent save
```

### 3. Cài Docker

```bash
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
# đăng xuất rồi đăng nhập lại
```

### 4. Đưa code lên và cấu hình

```bash
sudo mkdir -p /opt/tui-bong && sudo chown $USER /opt/tui-bong
git clone <repo> /opt/tui-bong   # hoặc scp file lên
cd /opt/tui-bong
cp .env.example .env
nano .env
```

Bắt buộc sửa: `DOMAIN`, `DB_ROOT_PASSWORD`, `DB_PASSWORD`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`.
Mật khẩu **chỉ dùng chữ và số** — ký tự `@ : / ?` sẽ làm hỏng `DATABASE_URL`.

### 5. Khởi động

```bash
docker compose up -d --build
docker compose logs -f app     # chờ đến khi thấy Next.js ready
docker compose exec app npx tsx prisma/seed.ts
```

`prisma migrate deploy` chạy tự động khi container `app` khởi động, tạo bảng `users` và `sessions`.

### 6. Tên miền free

1. duckdns.org → tạo subdomain, trỏ về IP công khai của máy.
2. `DOMAIN=ten-cua-ban.duckdns.org` trong `.env`.
3. `docker compose restart caddy` — Caddy tự xin chứng chỉ Let's Encrypt sau ~30 giây.

## Backup (bắt buộc)

Backup chỉ nằm trên cùng máy thì không tính là backup. Script có sẵn: `scripts/backup.sh`.

### Thiết lập một lần

```bash
chmod +x scripts/*.sh
sudo apt install -y age rclone
age-keygen -o ~/.age/key.txt          # lưu private key ra ngoài máy!
age-keygen -y ~/.age/key.txt          # in ra public key (age1...)
rclone config                          # tạo remote S3 trỏ Cloudflare R2
```

Thêm vào `.env`:

```
AGE_RECIPIENT=age1...                  # public key
RCLONE_REMOTE=r2:tui-bong-backup       # tên bucket
BACKUP_PING_URL=                       # tuỳ chọn: healthchecks.io
```

### Cron hằng ngày

```bash
crontab -e
# 2h sáng mỗi ngày
0 2 * * * cd /opt/tui-bong && set -a && . ./.env && set +a && ./scripts/backup.sh >> backups/backup.log 2>&1
```

Giữ 7 bản gần nhất (`KEEP_DAYS=7`). Mỗi tháng thử restore một lần:

```bash
rclone copy r2:tui-bong-backup/tui-bong-2026-01-01-0200.sql.gz.age ./
./scripts/restore.sh ./tui-bong-2026-01-01-0200.sql.gz.age
```

## Cập nhật phiên bản

```bash
cd /opt/tui-bong
git pull
docker compose up -d --build
```

Migration mới tự chạy trong container `app`.

## Bảo mật — checklist

- [ ] Đổi mật khẩu root MariaDB, không mở port 3306 ra ngoài (compose đã không publish port).
- [ ] SSH: chỉ mở 22 cho IP của bạn, hoặc dùng key-only (`PasswordAuthentication no`).
- [ ] `.env` quyền `600`, không commit lên git.
- [ ] Backup age private key lưu ngoài server.
- [ ] Cập nhật ảnh Docker mỗi tháng: `docker compose pull && docker compose up -d`.
- [ ] Xoá tài khoản không dùng, kiểm tra `/admin/sessions` định kỳ.

## Cấu trúc thư mục

```
src/
  app/                    route (App Router)
    layout.tsx            layout gốc
    page.tsx              trang chủ shop
    admin/
      actions.ts          server actions: đăng nhập, CRUD tài khoản
      login/page.tsx      trang đăng nhập
      (panel)/            khu vực đã đăng nhập
        layout.tsx        kiểm tra phiên + khung admin
        page.tsx          tổng quan
        accounts/         danh sách, tạo, sửa, khoá, xoá
        sessions/         phiên đang mở, thu hồi từng thiết bị
  components/
    common/Badge/         RoleBadge, StatusBadge
    common/Button/        Button + ButtonLink (variant, size)
    common/Popup/         modal dùng chung (ESC, backdrop, focus)
    pages/products/       ProductForm, popup thêm, nút xoá
    common/SubmitButton/  nút submit có trạng thái chờ
    form/Form/            form dùng chung: data, validate, error, submit, clear
    form/Select/          select tự vẽ (dropdown, bàn phím)
    layout/AdminShell/    sidebar + header
    layout/AdminNav/      menu điều hướng
    pages/login/          form đăng nhập
    pages/accounts/       form tạo, sửa, đổi mật khẩu, xoá
  lib/                    db.ts, auth.ts (session), password.ts,
                          validation.ts (zod), format.ts, constants.ts, types.ts
  styles/globals.css      Tailwind + class dùng chung
  middleware.ts           chặn /admin khi chưa có cookie
prisma/                   schema, migrations, seed
scripts/                  backup.sh, restore.sh
```

Mỗi component nằm trong thư mục riêng `TenComponent/TenComponent.tsx` + `index.ts` để re-export.
Alias `~/` trỏ tới `src/` (xem `tsconfig.json`).

Chỉ **cách tổ chức component** (thư mục riêng + `index.ts`, chia `common` / `layout` / `pages`) là học theo
`learning-english-admin`. Phần còn lại giữ đúng chuẩn App Router: route nằm trong `src/app`, logic server
dùng chung nằm trong `src/lib`. Không bê sang `src/pages`, redux, i18n hay SCSS module của dự án đó vì
nó chạy Pages Router.

## Sự cố thường gặp

| Hiện tượng | Nguyên nhân thường gặp |
|---|---|
| 502 Bad Gateway | app chưa build xong: `docker compose logs -f app` |
| Caddy không lấy được chứng chỉ | port 80 bị chặn ở Security List hoặc iptables |
| `Can't reach database server` | sai `DATABASE_URL`, hoặc container `db` chưa healthy |
| Đăng nhập báo sai mật khẩu mãi | chưa chạy seed, hoặc quên `npm run db:seed` |
| `Out of capacity` khi tạo máy | hết suất A1 ở AD đó, đổi AD hoặc thử lại sau |
| Trang chậm | máy đặt sai region — kiểm tra lại home region Singapore |
| `next dev` tự thoát, không in lỗi | `node_modules` hỏng (file bị ghi đè byte lạ) — xoá `node_modules` + `.npm-cache` rồi `npm install` lại |
| `TS1490: File appears to be binary` | cùng nguyên nhân trên, file trong `node_modules` bị hỏng |

## Phương án thay thế

Nếu sau này muốn bỏ vận hành máy chủ: đưa Next.js lên Netlify (free, cho phép thương mại) và MariaDB sang alwaysdata/Aiven, chỉ cần đổi `DATABASE_URL` và thêm `?connection_limit=1`.

