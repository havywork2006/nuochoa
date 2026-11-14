# Thư mục báo cáo

| File | Nội dung |
|---|---|
| `bao-cao.docx` | **Bản nộp** (Word, khổ A4, khoảng 9 trang). Mở bằng Word để chỉnh, điền các mục `TODO` |
| `bao-cao.md` | Bản gốc dạng Markdown, dùng để sinh lại file Word |
| `hinh-anh/` | Ảnh chụp giao diện (desktop 1280px, tablet 768px, mobile 360px) |
| `custom-reference.docx` | Mẫu định dạng (Times New Roman 10,5pt) dùng khi sinh Word |

## Việc nhóm cần làm trước khi nộp
Tìm `TODO` trong file Word rồi điền: tên và MSSV thành viên, URL website, số commit từng người (`git shortlog -sn`), kết quả kiểm thử thủ công, wireframe, tự đánh giá đóng góp. Chèn thêm ảnh wireframe vào mục 3.2.

## Sinh lại file Word từ Markdown (nếu sửa `bao-cao.md`)
Cần cài [Pandoc](https://pandoc.org). Sau khi chạy, mở file bằng Word và đặt lại khổ giấy A4 (Layout → Size → A4).

```powershell
pandoc bao-cao.md -o bao-cao.docx --reference-doc=custom-reference.docx --from markdown+pipe_tables+implicit_figures --number-sections --resource-path=.
```

> Nếu đã sửa trực tiếp trong Word, **không** sinh lại để tránh mất chỉnh sửa. Xuất PDF từ Word để nộp: `File → Save As → PDF`.
