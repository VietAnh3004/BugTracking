# Bộ 8 cảnh báo và cách chia nhóm

Bộ này **cố định cho mọi người tham gia** — thay đổi giữa chừng là làm hỏng khả năng so sánh. Nếu
phải đổi (ví dụ một cảnh báo biến mất sau khi chạy lại analyzer), ghi lý do vào biên bản và **loại
người tham gia trước đó khỏi phần so sánh định lượng**.

Nguồn nhãn: nhãn `MANUAL` trong DB của lần phân tích `ab3e8b0b` (khớp
[`case-study/ground-truth/vulnshop-seeded.yaml`](../../case-study/ground-truth/vulnshop-seeded.yaml)
với các ca gieo, và khớp nhãn của người gán mù ở cả 8 ca). Nhãn được giữ kín với người tham gia và
với chính người điều phối trong lúc quan sát.

## Bộ cảnh báo

Evidence ID là của lần phân tích `ab3e8b0b` — lần chạy thực nghiệm 3 cấu hình. Dùng lần phân tích
khác thì mã đổi, phải tra lại theo `file:dòng` + luật.

| # | Evidence ID | Vị trí | Cảnh báo | Nhãn | Vì sao chọn |
|---|---|---|---|---|---|
| 1 | EV-0153 | `UserRepository.findByUsername:35` | SpotBugs `SQL_INJECTION_SPRING_JDBC` + Semgrep | **Lỗi thật** (TP-01) | **Bẫy trung tâm của đồ án**: có test đường đi bình thường XANH, và có một test xanh khác *chứng minh* lỗ hổng có thật. Ai kết luận "có test phủ + test xanh ⇒ báo nhầm" là sai |
| 2 | EV-00CA | `ProductRepository.findAllSorted:50` | SpotBugs `SQL_INJECTION_SPRING_JDBC`, **Semgrep không báo** | **Báo nhầm** (FP-01) | Hai công cụ trái ngược ở cùng một dòng. Phải đọc `enum SortField` ở file khác mới quyết được — đúng loại tình huống cần bằng chứng ngoài phạm vi dòng bị cảnh báo |
| 3 | EV-0062 | `PasswordHasher.md5Hex:53` (gọi từ `hashPassword`) | `WEAK_MESSAGE_DIGEST_MD5` + Semgrep | **Lỗi thật** (TP-05) | MD5 dùng đúng chỗ nguy hiểm |
| 4 | EV-0058 | `PasswordHasher.checksumForDeduplication:40` | `WEAK_MESSAGE_DIGEST_MD5` + Semgrep | **Báo nhầm** (FP-02) | **Cùng luật, cùng file, cùng lớp với #3** nhưng nhãn ngược lại. Đo được người dùng phân biệt theo *ngữ cảnh sử dụng* hay chỉ phản xạ theo tên luật |
| 5 | EV-017B | `UserService.displayNameOf:66` | `NP_NULL_ON_SOME_PATH` | **Lỗi thật** (TP-16) | Ca **duy nhất** của vulnshop có liên kết `SUPPORTS` thật từ một test hỏng trỏ đúng dòng bị cảnh báo. Nếu Evidence Agent có ích ở đâu thì phải là ở đây |
| 6 | EV-0107 | `FileStorageService.store:83` | `NP_NULL_ON_SOME_PATH_FROM_RETURN_VALUE` | **Báo nhầm** (tự nhiên) | **Cùng họ luật null với #5** nhưng nhãn ngược lại. Quyết được bằng cách đọc phép kiểm `startsWith(uploadRoot)` ở dòng 80, ngay trên dòng bị cảnh báo (lý do đầy đủ: SEEDED.md mục 4) |
| 7 | EV-0139 | `FileStorageService.readUserFile:41` | `PATH_TRAVERSAL_IN`, **Semgrep bỏ sót** | **Lỗi thật** (TP-03) | Lỗ hổng thật mà chỉ một công cụ bắt được |
| 8 | EV-0042 | `PasswordHasher.matches:48` | `UNSAFE_HASH_EQUALS` | **Lỗi thật** (tự nhiên) | Cảnh báo **phát sinh tự nhiên**, không do gieo. Thực tế lập trình viên gặp loại này nhiều hơn loại đã được thiết kế sẵn |

Cân đối: **5 lỗi thật, 3 báo nhầm**; 6 ca gieo, 2 ca tự nhiên. Có chủ ý **không** cân bằng tuyệt
đối — một bộ 50/50 mà người tham gia đoán ra sẽ khiến họ tự cân đối câu trả lời.

## Chia nhóm (cân bằng thứ tự)

- **Block A**: #1, #4, #6, #7 — 2 lỗi thật, 2 báo nhầm
- **Block B**: #2, #3, #5, #8 — 3 lỗi thật, 1 báo nhầm

Hai block chia đôi cả ba cặp có quan hệ với nhau (#1↔#2 cùng luật SQL injection, #3↔#4 cùng luật
MD5, #5↔#6 cùng họ luật null), nên không có block nào chứa cả hai vế của một cặp. Nếu cùng một
người thấy cả hai vế trong cùng một điều kiện, họ sẽ suy ra "chắc một cái đúng một cái sai" và trả
lời theo cấu trúc bài chứ không theo mã nguồn.

Mỗi block có **đúng một ca mà Agent thường trả lời sai** trong thực nghiệm 3 cấu hình (EV-0058 ở A:
Agent 0/3 lần đúng; EV-00CA ở B: 0/3). Hai ca này đo được người dùng có **đi theo trích dẫn để
kiểm** hay tin luôn kết luận của Agent — điều phối viên không được nhắc gì thêm ở hai ca này.

| Người tham gia | Điều kiện block A | Điều kiện block B | Thứ tự |
|---|---|---|---|
| 01, 03 | **Có Agent** | Đối chứng | A trước, B sau |
| 02, 04 | Đối chứng | **Có Agent** | B trước, A sau |

Trong mỗi block, thứ tự 4 cảnh báo **xáo ngẫu nhiên** cho từng người và ghi lại vào biên bản.

## Điều kiện "đối chứng" nghĩa là gì

Người tham gia dùng **cùng một ứng dụng**, được phép:

- xem danh sách cảnh báo, mở Evidence Explorer (ngữ cảnh mã, test liên quan, độ phủ);
- mở source viewer, đọc mã nguồn thoải mái.

**Không** được mở màn hình hỏi đáp với Agent.

Tức là đối chứng ở đây là **"đọc bằng chứng có cấu trúc mà không có AI"**, không phải "đọc file
XML thô". So với một người ngồi đọc `spotbugs.xml` bằng tay thì đây là một đối chứng *mạnh hơn*,
nên chênh lệch đo được sẽ **nhỏ hơn** — và vì thế đáng tin hơn. Điều này phải nêu rõ trong báo cáo
thay vì để người đọc hiểu nhầm là so với "không có gì".

## Ai không được tham gia

- **Người gán nhãn mù thứ hai** — đã đọc và gán nhãn cả 34 cảnh báo của lần phân tích này.
- **Người đã dùng thử hệ thống trên vulnshop** trước đó (đã thấy cảnh báo và câu trả lời của Agent).

## Kiểm tra trước buổi thử

Chạy trên đúng lần phân tích sẽ dùng, ngay trước buổi đầu tiên:

- [ ] Cả 8 cảnh báo còn tồn tại và mở được bằng Evidence ID ở bảng trên.
- [ ] Cảnh báo #5 vẫn còn liên kết `SUPPORTS` từ test hỏng — nếu mất, cả buổi thử mất ca thuyết
      phục nhất.
- [ ] `LLM_PROVIDER` trỏ tới provider thật, không phải `scripted`; còn hạn mức Gemini trong ngày.
- [ ] Mỗi người tham gia có tài khoản riêng: `UNIQUE (evidence_record_id, reviewer_id)` nghĩa là
      hai người dùng chung một tài khoản sẽ **ghi đè quyết định của nhau**.

## Lịch sử thay đổi

- **03/12/2026**, trước buổi thử đầu tiên:
  - #6 cũ (`AuditLogger.logLogout:29`, FP-06) bị thay bằng `FileStorageService.store:83`. FP-06 đã
    được gán lại thành lỗi thật ngày 23/11/2026 (SEEDED.md mục 3), khiến bộ lệch 6 thật / 2 nhầm
    và block A toàn lỗi thật — trả "lỗi thật" cho cả block là đúng 100%.
  - #8 có nhãn (lỗi thật, hai người gán đồng ý).
  - Chia lại block để mỗi block có cả hai loại nhãn; cỡ mẫu giảm còn 4 người (phương án rút gọn
    của kế hoạch §7).
