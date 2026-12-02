# Bảng Con

**toán nhân · lớp 3** — một trang web nhỏ để học sinh lớp 3 luyện *nhân số có ba chữ số với số có một chữ số*, và để điểm về thẳng kênh Discord của cô giáo.

Cô giáo chọn số phép tính (hoặc tự nhập đề), bấm **Tạo link cho học sinh**, rồi dán một link duy nhất vào nhóm lớp. Học sinh mở link, viết tên, làm bài ngay — không cần tài khoản, không cần cài gì.

---

## Dùng nhanh

1. Mở trang, bấm tab **Cô giáo**.
2. Chọn số phép tính, cách ra đề, dán webhook Discord (nếu muốn nhận điểm).
3. Bấm **Tạo link cho học sinh** → **Sao chép** → dán vào nhóm lớp.

Học sinh mở link, gõ tên, bấm **Bắt đầu**, rồi bấm các số trên bàn phím và **Kiểm tra** sau mỗi câu. Đúng có dấu tick vàng và tiếng "đúng"; sai có dấu gạch chéo màu san hô, hiện đáp án đúng, và tiếng "sai".

## Trang Cô giáo

### Số phép tính
- Chọn nhanh **5 / 10 / 15 / 20**, hoặc nhập số khác từ **3 đến 40**.
- Ở chế độ **Cô nhập đề có sẵn**, số phép tính đi theo danh sách cô nhập.

### Cách ra đề
- **Máy ra đề ngẫu nhiên**: mỗi lượt một đề mới, luôn là số có ba chữ số nhân với số có một chữ số.
- **Cô nhập đề có sẵn**: mỗi dòng một phép tính, ví dụ:

  ```
  214 × 3
  307 × 4
  128 × 9
  ```

  Có thể viết `x`, `X` hoặc `*` thay cho dấu `×`; viết `214 × 3 = 642` cũng được (phần sau dấu `=` được bỏ qua). Dòng không đọc được sẽ bị bỏ qua và trang báo lại số dòng đã bỏ.

### Buổi học
Tên buổi (ví dụ `Lớp 3A · thứ Ba`) sẽ hiện trong tin nhắn Discord để cô biết điểm thuộc buổi nào. Nếu để trống, trang dùng tên mặc định theo ngày.

### Webhook Discord
1. Vào kênh Discord muốn nhận điểm → **Sửa kênh** → **Tích hợp** → **Webhook** → **Webhook mới**.
2. Bấm **Sao chép URL Webhook**.
3. Dán vào ô **Webhook của kênh điểm**. Có thể bấm **Gửi thử một tin** để kiểm tra.

Chỉ link dạng `https://discord.com/api/webhooks/…` mới được chấp nhận. Trang không gửi gì nếu ô này để trống.

### Link cho học sinh
Link chứa toàn bộ cấu hình trong phần `#de=…`:
- số phép tính,
- cách ra đề và danh sách đề (nếu có),
- tên buổi,
- webhook (nếu có).

Vì vậy không cần máy chủ. Mở link trên máy khác là cấu hình đi theo. Nếu mở link trần (không có `#de=…`), trang mặc định giao **10 phép tính ngẫu nhiên**.

> **Lưu ý bảo mật:** ai mở link bài học cũng đọc được webhook trong link. Hãy tạo webhook riêng cho kênh điểm, và đổi webhook nếu link bị phát tán. Trang đã ghi rõ điều này ngay trong form.

## Điểm về Discord

Khi học sinh làm xong:
- Mỗi em gửi **một tin riêng** vào kênh: tên, số câu đúng/tổng, thời gian, tên buổi, và danh sách câu sai kèm đáp án đúng.
- Nếu gửi lỗi, màn hình kết quả hiện **Gửi lại điểm**.
- Không có webhook thì màn hình kết quả ghi `chưa có webhook` và chỉ hiện điểm trên máy.

Tab **Cô giáo** còn có **Sổ điểm trên máy này**:
- Lưu các lượt làm bài **trên đúng trình duyệt đó** (localStorage), không phải trên máy chủ.
- Bấm **Gửi tổng hợp về Discord** để gửi một bảng gồm tên, điểm và thời gian của các lượt trong sổ (tối đa 22 dòng mỗi tin, kèm điểm trung bình).
- Nếu học sinh làm trên điện thoại của mình, dòng điểm nằm trong sổ trên máy em đó; muốn gộp cả lớp, cô dùng tin nhắn riêng từng em đã về Discord.

## Âm thanh

- Nhạc nền và tiếng đúng/sai được tổng hợp ngay trong trình duyệt (Web Audio), không có tệp âm thanh nào phải tải.
- Hai nút loa ở góc phải bật/tắt nhạc nền và tiếng đúng/sai.
- Nhạc chỉ bắt đầu sau lần chạm/click đầu tiên, theo quy định tự phát của trình duyệt.
- Hệ điều hành bật **giảm chuyển động** thì các hiệu ứng chuyển động tự rút ngắn.

## Chạy thử trên máy

Cần một máy chủ tĩnh nhỏ (không mở trực tiếp bằng `file://` nếu muốn chia sẻ link):

```powershell
cd "đường-dẫn-tới-thư-mục-này"
python -m http.server 8765 --bind 127.0.0.1
```

Mở `http://127.0.0.1:8765/`.

## Đưa lên mạng

Thư mục này là một trang tĩnh, không cần bước build. Có thể đưa cả thư mục lên:

- **GitHub Pages** (đưa `index.html`, `styles.css`, `app.js` lên nhánh `gh-pages` hoặc thư mục `/docs`),
- **Netlify / Cloudflare Pages / Vercel** (kéo-thả thư mục),
- bất kỳ máy chủ tĩnh nào (Nginx, Apache, S3…).

Sau khi có địa chỉ công khai, mở trang bằng địa chỉ đó rồi tạo link — link tạo từ `file://` chỉ dùng được trên chính máy cô.

## Cấu trúc

| Tệp | Nội dung |
| --- | --- |
| `index.html` | khung trang: cổng vào, bài làm, kết quả, form cô giáo, sổ điểm |
| `styles.css` | toàn bộ giao diện bảng con: bảng đá, khung gỗ, phấn, màu trạng thái |
| `app.js` | mã hoá cấu hình vào link, luồng làm bài, âm thanh Web Audio, gửi Discord |
| `PRODUCT.md` | mô tả sản phẩm, người dùng, giả định |
| `DESIGN.md` | hệ thống thiết kế đã chốt (màu, chữ, khoảng cách, quy tắc) |

## Giới hạn đã biết

- **Không có máy chủ**: không có sổ điểm chung cho cả lớp, không có bảng xếp hạng trực tiếp, không chặn được học sinh mở tab Cô giáo.
- **Webhook nằm trong link**: bất kỳ ai có link đều thấy và có thể gửi tin tới webhook đó.
- **Sổ điểm là cục bộ**: xoá dữ liệu trình duyệt là mất sổ trên máy đó.
- **Tên học sinh chỉ để hiển thị**: không có đăng nhập, không xác minh danh tính.
- **Điểm gửi từ trình duyệt học sinh**: mạng trường chặn `discord.com` thì tin sẽ không đi; màn hình kết quả sẽ báo và cho gửi lại.

## Đã kiểm thử

- Giao diện ở 1440×900, 1024×700, 390×844 và 360×640: không tràn ngang, bàn phím số và nút chính nằm trong vùng nhìn.
- Luồng đầy đủ: tên trống bị chặn, làm đúng/sai, đáp án sai bị gạch, chuyển câu, màn hình kết quả, sao theo số câu sai, danh sách câu cần xem lại.
- Cô giáo: nhập đề tay (báo số dòng bỏ qua), đổi số phép tính, kiểm tra webhook sai, tạo link, mở lại link giữ cấu hình, link trần mặc định 10 câu.
- Không có lỗi console trong các lượt kiểm thử tự động.
- Âm thanh không kiểm thử được trong môi trường headless; chỉ xác nhận hai nút bật/tắt không gây lỗi.
