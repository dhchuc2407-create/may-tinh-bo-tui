# Máy tính bỏ túi

Máy tính khoa học tiếng Việt chạy trên web và Android, giao diện kính lỏng.

**Designed by Huy Chức**

## Tính năng

- Bàn phím SHIFT/ALPHA, màn hình hiện công thức dạng sách giáo khoa, 6 bộ màu, 2 kiểu phím, nút chuyển chế độ đơn giản
- Phân số, căn, π, độ phút giây, số phức, tích phân, đạo hàm, Σ, Π, SOLVE, biến nhớ, hằng số khoa học
- 12 chế độ: phương trình và hệ, bất phương trình, bảng giá trị và đồ thị, ma trận, vectơ, số phức, hệ đếm, thống kê và hồi quy, phân phối xác suất, số học, tỉ lệ, đổi đơn vị
- Số viết kiểu Việt Nam (`1.234,5`), tham số ngăn cách bằng `;`

## Cấu trúc

| Thư mục | Nội dung |
|---|---|
| `web/core.js` | Phân tích và tính biểu thức, không dùng `eval` |
| `web/tools.js` | 12 chế độ |
| `web/app.js`, `web/index.html` | Giao diện |
| `android/` | Ứng dụng Android (WebView, không cần quyền Internet), lấy thẳng mã từ `web/` |
| `design/` | Vẽ logo và xuất các cỡ biểu tượng |
| `tests/` | Kiểm tra bộ tính |

## Chạy trên web

Mở <https://dhchuc2407-create.github.io/may-tinh-bo-tui/>, hoặc mở `web/index.html` trên máy. Trang `index.html` ở thư mục gốc chỉ chuyển tiếp vào `web/` cho GitHub Pages.

## Kiểm tra

```
node tests/core.test.mjs
```

## Tạo APK

Cần JDK 17 trở lên và Android SDK 35.

```
cd android
./gradlew assembleRelease
```

Để ký bản phát hành, tạo `android/keystore.properties` với `storeFile`, `storePassword`, `keyAlias`, `keyPassword`. Không đưa tệp này hoặc khóa ký lên kho mã.

## Phông chữ

Be Vietnam Pro và Barlow Condensed, giấy phép SIL OFL 1.1 (xem `web/fonts/`).
