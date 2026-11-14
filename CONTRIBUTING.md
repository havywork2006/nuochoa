# Quy ước làm việc nhóm

## Git flow

- `main`: luôn chạy được, là bản nộp. **Không commit thẳng vào `main`** khi nhóm đã bắt đầu làm song song.
- Mỗi việc một nhánh: `feature/<ten-chuc-nang>` hoặc `fix/<ten-loi>` (chữ thường, gạch ngang).
- Mở Pull Request vào `main`, nhờ **ít nhất 1 bạn khác review** trước khi merge.
- Mỗi thành viên có tối thiểu **5 commit có ý nghĩa** (yêu cầu của đề).

```bash
git checkout main && git pull
git checkout -b feature/ten-chuc-nang
# ...sửa code...
git add <file>
git commit -m "Add price range filter to products page"
git push -u origin feature/ten-chuc-nang
```

## Commit message

Câu mệnh lệnh, tiếng Anh hoặc tiếng Việt không dấu, mô tả hành động. Tránh: `update`, `fix`, `abc`.

| Tốt | Chưa tốt |
|---|---|
| `Add coupon validation to calculator` | `update` |
| `Fix cart badge not updating after remove` | `fix bug` |

## Quy tắc mã

- Thụt lề 2 dấu cách (xem `.editorconfig`); HTML/CSS/JS tách file, không viết inline.
- Tên biến, hàm, class, id có ý nghĩa; xóa code không dùng.
- Không dùng `eval`; không chèn dữ liệu động bằng `innerHTML`.
- Thêm thư viện/ảnh mới → ghi nguồn vào mục “Nguồn tài nguyên” của `README.md`.
- Dùng AI → ghi thêm entry vào `docs/AI_USAGE.md` và tự đọc, kiểm thử, giải thích được đoạn mã đó.

## Trước khi mở Pull Request

1. Chạy `scripts\serve.ps1`, mở `/tests/unit.html` và `/tests/smoke.html` → không có dòng FAIL.
2. Mở DevTools Console khi thao tác trang bạn sửa → không có lỗi đỏ.
3. Kiểm tra 360px / 768px / 1200px nếu sửa giao diện.
4. Không commit file lớn (video), khóa SSH, mật khẩu, token.
