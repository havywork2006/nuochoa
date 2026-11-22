# Triển khai lên VPS Linux (Nginx)

## Cấu hình đang chạy thật (nuochoa.demoproject.io.vn)

Website đang chạy tại **https://nuochoa.demoproject.io.vn** trên server do người quản lý Zafago vận hành. Phần dưới đây là hướng dẫn chung; với server này cần lưu ý:

| Hạng mục | Giá trị / quy tắc |
|---|---|
| Cổng SSH | Cổng riêng (không phải 22), lưu trong secret `DEPLOY_PORT` |
| Tài khoản deploy | Chỉ được `rsync` vào thư mục web, **không có shell**; `DEPLOY_PATH` = `/` |
| Host key | Ghim trong secret `DEPLOY_KNOWN_HOSTS` (workflow dùng `StrictHostKeyChecking=yes`) |
| Nginx | Cấu hình riêng của server. File `deploy/nginx.conf` trong repo **không được dùng**; cần đổi gì thì nhờ người quản lý |
| CSP | `script-src 'self'`: **không viết script inline và không dùng `onclick=`**. Chỉ cho phép tải style/font từ chính site, Google Fonts và `cdnjs.cloudflare.com`; không gọi API ngoài. Muốn thêm CDN phải nhờ người quản lý mở |
| Công cụ tìm kiếm | Site có `noindex` |
| Dung lượng | Thư mục web tối đa 1 GB |
| Không đưa lên server | `tests/`, `docs/`, `scripts/`, `deploy/`, các file ẩn, `README.md`, `CONTRIBUTING.md` (workflow tự loại) |

Khóa deploy dùng trong GitHub Actions là khóa riêng tạo ngoài thư mục dự án và **không bao giờ commit**; khóa công khai do người quản lý server gắn vào tài khoản deploy.

Website là file tĩnh nên chỉ cần Nginx (hoặc Apache) – không cần Node, PHP hay database.

## 1. Chuẩn bị VPS (một lần)

```bash
sudo apt update && sudo apt install -y nginx rsync
sudo mkdir -p /var/www/stamv
sudo chown -R $USER:$USER /var/www/stamv
```

## 2. Cấu hình Nginx

1. Sao chép `deploy/nginx.conf` lên VPS tại `/etc/nginx/sites-available/stamv`.
2. Sửa `server_name` thành tên miền của bạn (hoặc xóa dòng này để truy cập bằng IP).
3. Kích hoạt:

```bash
sudo ln -s /etc/nginx/sites-available/stamv /etc/nginx/sites-enabled/stamv
sudo rm -f /etc/nginx/sites-enabled/default      # nếu cần
sudo nginx -t && sudo systemctl reload nginx
```

4. (Khuyến nghị) HTTPS miễn phí:

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.example
```

## 3. Đưa code lên – cách thủ công

Từ máy của bạn (Git Bash/WSL/PowerShell có `scp`):

```bash
scp -r index.html pages assets USER@IP_VPS:/var/www/stamv/
```

Hoặc dùng `rsync` (nhanh hơn từ lần 2):

```bash
rsync -az --delete --exclude '.git' --exclude 'docs' --exclude 'tests' \
  --exclude 'scripts' --exclude 'deploy' --exclude '.github' ./ USER@IP_VPS:/var/www/stamv/
```

## 4. Đưa code lên – tự động bằng GitHub Actions

Mỗi lần `git push` vào nhánh `main`, workflow `.github/workflows/deploy.yml` sẽ kiểm tra liên kết rồi rsync lên VPS.

1. Trên máy của bạn tạo **khóa SSH riêng chỉ để deploy** (không đặt passphrase):
   ```bash
   ssh-keygen -t ed25519 -f stamv_deploy -C "stamv-deploy" -N ""
   ```
2. Thêm nội dung `stamv_deploy.pub` vào `~/.ssh/authorized_keys` của user trên VPS.
3. Trên GitHub: **Settings → Secrets and variables → Actions → New repository secret**, tạo 4 secret:
   `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_PATH` (ví dụ `/var/www/stamv/`), `DEPLOY_KEY` (toàn bộ nội dung file private `stamv_deploy`).
4. **Không commit** file `stamv_deploy` vào repo (`.gitignore` đã chặn `id_rsa*`, `*.pem`, `*.key`; đặt khóa ngoài thư mục dự án).
5. Push một thay đổi nhỏ và theo dõi tab **Actions**.

## 5. Kiểm tra sau khi deploy (khớp tiêu chí “URL hoạt động, không lỗi tài nguyên”)

- Mở URL, bấm qua đủ 7 trang; mở DevTools → Console không có lỗi đỏ, Network không có 404.
- Đường dẫn ảnh/JS dùng chữ thường và tương đối nên không lỗi chữ hoa/thường trên Linux.
- Thử trên điện thoại thật (hoặc DevTools 360px / 768px / 1200px).
- Thử mở thẳng `https://domain/tests/` → phải trả 404 (đã chặn trong Nginx).

## 6. Phương án dự phòng khi mạng lớp kém

Chạy cục bộ bằng `scripts\serve.ps1` (không cần Internet cho Bootstrap/jQuery vì đã có file local; chỉ icon Font Awesome và font Google cần mạng, thiếu chúng giao diện vẫn dùng được).

## Tag bản nộp

```bash
git tag -a v1.0 -m "Ban nop chinh thuc"
git push origin v1.0
```

## Cache-busting khi sửa CSS/JS

Server cache file CSS/JS/ảnh **7 ngày** (max-age=604800). Sau khi sửa một file CSS hoặc JS, **đổi số phiên bản trong địa chỉ file ở các trang HTML dùng nó** (ví dụ site-chrome.css?v=20261122 thành ?v=20261201) để người đã từng vào trang tải bản mới ngay. Nếu quên, người dùng sẽ thấy giao diện cũ (ví dụ chữ ở header bị gạch chân) cho đến khi hết hạn cache hoặc nhấn Ctrl+F5.
