# User study — thiết kế và tài liệu chuẩn bị

Kế hoạch §6 yêu cầu **chuẩn bị form + kịch bản từ tuần 14, không để đến tuần 16**. Thư mục này là
kết quả của yêu cầu đó. Buổi thử thật dời sang tháng 12/2026 và làm **online**: người tham gia dùng
bản triển khai ở `vsleuth.id.vn` và chia sẻ màn hình qua cuộc gọi video để người điều phối quan sát.

| File | Dùng khi nào |
|---|---|
| [phieu-dong-y.md](phieu-dong-y.md) | Đầu buổi, trước khi làm bất cứ việc gì |
| [kich-ban-buoi-thu.md](kich-ban-buoi-thu.md) | Người điều phối đọc theo, từng bước |
| [bo-canh-bao.md](bo-canh-bao.md) | Bộ 8 cảnh báo cố định + cách chia nhóm |
| [phieu-danh-gia.md](phieu-danh-gia.md) | Cuối buổi — Likert 1–5 và câu hỏi mở |

## Câu hỏi nghiên cứu mà buổi thử này trả lời

**RQ3**: bằng chứng có cấu trúc kèm trích dẫn kiểm chứng được có giúp lập trình viên phán đoán
cảnh báo phân tích tĩnh **nhanh hơn và đúng hơn** so với đọc output thô của công cụ không?

Với 4 người, đây là **nghiên cứu định tính có số liệu mô tả**, không phải kiểm định thống kê.
Báo cáo phải nói thẳng điều đó thay vì gắn p-value vào một mẫu 4 người.

## Thiết kế: trong-đối-tượng (within-subject), có cân bằng thứ tự

Mỗi người xử lý **cả 8 cảnh báo**: 4 cảnh báo với Evidence Agent, 4 cảnh báo chỉ với output thô
của công cụ.

Vì sao không chia người thành hai nhóm (between-subject):

- **Cỡ mẫu quá nhỏ.** 4 người chia đôi còn 2 người mỗi nhánh. Chênh lệch trình độ giữa hai người
  bất kỳ lớn hơn nhiều so với hiệu ứng đang muốn đo, nên kết quả sẽ nói về **người tham gia** chứ
  không nói về **công cụ**.
- **Trong-đối-tượng cho phép mỗi người tự làm đối chứng cho chính mình.** So sánh trong cùng một
  người loại được biến nhiễu lớn nhất.

Đánh đổi phải khai báo trong báo cáo: **hiệu ứng lan (carry-over)**. Người dùng học được cách suy
nghĩ từ Agent ở block đầu rồi áp dụng cho block sau, khiến chênh lệch bị **thu hẹp** — tức là
thiên lệch theo hướng *bất lợi* cho giả thuyết, không phải hướng có lợi. Đó là lý do chấp nhận
được. Cân bằng thứ tự (nửa số người bắt đầu bằng block có Agent, nửa còn lại ngược lại) để hiệu
ứng này không dồn về một phía.

## Dữ liệu thu được và chỗ nó nằm

| Thứ đo | Nguồn | Ghi chú |
|---|---|---|
| Quyết định (Accept/Reject/Uncertain/Insufficient) | `human_review.decision` | |
| Có dùng Agent hay không | `human_review.message_id` (NULL = đối chứng) | Backend kiểm ba điều kiện, xem [ADR 0011](../adr/0011-human-review-gan-vao-canh-bao.md) |
| Lý do | `human_review.note` | Bắt buộc với `REJECT` và `UNCERTAIN` (quy ước của buổi thử, không phải ràng buộc DB) |
| **Time to understand** | **Người điều phối bấm giờ**, ghi tay vào biên bản | **KHÔNG** lấy từ `human_review.seconds_spent` |
| Response usefulness | [phieu-danh-gia.md](phieu-danh-gia.md), Likert 1–5 | |

> `human_review.seconds_spent` do trình duyệt tự đo nên không đáng tin: người tham gia đổi tab, đọc
> lại, hoặc dừng để hỏi. Nó được ghi lại để đối chiếu, nhưng **"Time to understand" của kế hoạch
> §6 là số bấm giờ thủ công**. Trộn hai nguồn này vào một cột trong báo cáo là sai số liệu.

## Ngưỡng dừng và phương án rút gọn

Kế hoạch §7 đã ghi user study là mục **thứ ba** trong danh sách cắt nếu trượt tiến độ: giảm còn
3–4 người và báo cáo hoàn toàn định tính. **Đã chuyển sang phương án này (03/12/2026): 4 người.**

## Lấy số liệu của từng người

CSV xuất từ Dashboard và các ô "Có dùng Agent" / "Nhóm đối chứng" **gộp mọi người đánh giá của lần
phân tích** — kể cả các đánh giá có từ trước buổi thử (chủ dự án và người dùng thử đã xét lần phân
tích `ab3e8b0b`). Vì vậy số liệu user study lấy thẳng từ DB, lọc theo tài khoản người tham gia:

```sql
SELECT u.email, e.short_id, r.decision, r.message_id IS NOT NULL AS used_agent,
       r.seconds_spent, r.note, r.created_at, g.label AS ground_truth
  FROM human_review r
  JOIN app_user u        ON u.id = r.reviewer_id
  JOIN evidence_record e ON e.id = r.evidence_record_id
  LEFT JOIN ground_truth_label g ON g.evidence_record_id = e.id AND g.source = 'MANUAL'
 WHERE r.analysis_run_id = '<id lần phân tích>'
   AND u.email IN ('<email người tham gia>')
 ORDER BY u.email, r.created_at;
```

Hỏi đáp với Agent của người tham gia cũng ghi vào lần phân tích này, nên các chỉ số Agent trên
Dashboard sẽ đổi sau buổi thử. **Tải CSV của lần phân tích trước buổi đầu tiên** để giữ số liệu cũ.
