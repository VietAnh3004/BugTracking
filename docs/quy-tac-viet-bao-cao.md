# Quy tắc viết quyển báo cáo (LaTeX)

Áp dụng cho mọi mục của quyển báo cáo đồ án. Báo cáo viết trên Overleaf. Mỗi mục được soạn thành
mã LaTeX kèm các mục `.bib` mới (nếu có), rồi dán vào Overleaf.

## 1. Môi trường

| Hạng mục | Giá trị |
|---|---|
| Nơi viết | Overleaf, mẫu AxisEngine (file chính `DoAn.tex`) |
| Trình biên dịch | pdfLaTeX, gói `vietnam`, lớp `report` + `scrextend` cỡ 13pt |
| Tài liệu tham khảo | biblatex, style `ieee`, backend biber, file `Danh_sach_tai_lieu_tham_khao.bib` |
| Gói có sẵn | `float`, `array`, `longtable`, `multirow`, `caption`, `listings`, `hyperref` |
| Gói đã thêm | `tikz` (đặt trước `hyperref`) |
| KHÔNG có | `tabularx`, `seqsplit`, thư viện TikZ (`\usetikzlibrary`) |

Thêm gói mới vào preamble thì ghi lại vào bảng trên.

## 2. Tên chương và tên mục

**Giữ nguyên văn tên theo dàn ý, KHÔNG dịch thuật ngữ tiếng Anh chuyên ngành sang tiếng Việt.**
Ví dụ: viết `False positives và khó khăn của người phát triển`, không viết
`Cảnh báo sai và khó khăn của người phát triển`.

Trong thân bài, khi một thuật ngữ tiếng Anh xuất hiện lần đầu, giữ nguyên tiếng Anh. Có thể kèm
cách gọi tiếng Việt trong ngoặc nếu cần giải thích.

Dàn ý (nguồn chuẩn cho tên mục và nhãn):

| Mục | Tên | Nhãn |
|---|---|---|
| **Chương 1** | Giới thiệu | |
| 1.1 | Bối cảnh và động lực | `sec:boi-canh-dong-luc` |
| 1.2 | Bài toán giải thích và đánh giá static-analysis warnings | `sec:bai-toan` |
| 1.3 | False positives và khó khăn của người phát triển | `sec:canh-bao-sai` |
| 1.4 | Hạn chế của LLM khi thiếu bằng chứng | `sec:han-che-llm` |
| 1.5 | Bài toán, mục tiêu, phạm vi và kết quả dự kiến | `sec:muc-tieu-pham-vi` |
| **Chương 2** | Cơ sở lý thuyết và nghiên cứu liên quan | `chap:co-so-ly-thuyet` |
| 2.1 | Tổng quan ngắn về phân tích chương trình | `sec:phan-tich-chuong-trinh` |
| 2.2 | Static program analysis và static warnings | `sec:canh-bao-tinh` |
| 2.3 | True positive, false positive và false negative | `sec:tp-fp-fn` |
| 2.4 | Bằng chứng từ mã nguồn và kiểm thử | `sec:bang-chung` |
| 2.5 | LLM trong phân tích mã nguồn và các giới hạn | `sec:llm-ma-nguon` |
| 2.6 | AI Agent cho kỹ nghệ phần mềm | `sec:ai-agent` |
| 2.7 | Conversational interfaces cho tác vụ phân tích phần mềm | `sec:giao-dien-hoi-thoai` |
| 2.8 | Evidence-grounded reasoning, traceability và human-in-the-loop | `sec:truy-vet` |
| 2.9 | Các nghiên cứu liên quan và khoảng trống | `sec:nghien-cuu-lien-quan` |
| **Chương 3** | Nền tảng phân tích cảnh báo mã nguồn dựa trên bằng chứng và AI Agent | |
| 3.1 | Phát biểu bài toán và yêu cầu hệ thống | `sec:yeu-cau` |
| 3.2 | Kiến trúc tổng thể | |
| 3.3 | Unified Evidence Model | |
| 3.4 | Pipeline thu thập và liên kết warning-code-test | |
| 3.5 | Evidence Store và Evidence Retrieval | |
| 3.6 | Evidence-Grounded AI Agent | |
| 3.7 | Conversational Analysis Chatbot | |
| 3.8 | Evidence traceability | |
| 3.9 | Human Review và feedback | |
| **Chương 4** | Cài đặt và đánh giá | |
| 4.1 | Công nghệ và môi trường triển khai | |
| 4.2 | Cài đặt nền tảng web và các mô-đun phân tích | |
| 4.3 | Cài đặt AI Agent và chatbot | |
| 4.4 | Xây dựng case study và ground truth | |
| 4.5 | Thiết kế thực nghiệm LLM-Code, LLM-Static và Evidence-Agent | |
| 4.6 | Các chỉ số đánh giá | |
| 4.7 | Kết quả định lượng và định tính | |
| 4.8 | Đánh giá trải nghiệm hội thoại và khả năng truy vết bằng chứng | |
| 4.9 | Phân tích lỗi và hạn chế | |
| **Chương 5** | Kết luận và hướng phát triển | |
| 5.1 | Tổng kết kết quả đạt được | |
| 5.2 | Đóng góp kỹ thuật của sản phẩm | |
| 5.3 | Kết quả thực nghiệm | |
| 5.4 | Hạn chế | |
| 5.5 | Hướng mở rộng: security evidence, runtime evidence, sinh test, patch recommendation, patch verification, multi-agent và CI/CD integration | |

Mục nhỏ bên trong một mục dùng `\subsection*{...}` (không đánh số) trừ khi mẫu yêu cầu đánh số.
Tên mục nhỏ cũng theo quy tắc trên. Ví dụ ở 2.8: `Evidence-grounded reasoning`, `Traceability`,
`Human-in-the-loop`.

## 3. Độ dài và văn phong

- Độ dài **co giãn theo nội dung**, không ép đúng một trang.
- Tiếng Việt, câu ngắn. Ý liệt kê từ ba phần trở lên thì tách thành `itemize`/`enumerate`, không
  nhồi vào một câu dài.
- Không lặp nội dung giữa các mục. Ví dụ đã phân vai:
  - 1.4 nêu **biểu hiện** hạn chế của LLM, 2.5 nêu **nguyên nhân** gốc.
  - 2.1 chỉ giới thiệu xấp xỉ trên/dưới; TP/FP/FN định nghĩa ở 2.3.
  - Chương 2 dừng ở mức khái niệm; chi tiết cài đặt (6 loại bằng chứng, 4 quan hệ, 8 phương pháp
    liên kết, tên công cụ của Agent) để ở Chương 3.
- Số liệu chỉ lấy từ dữ liệu thật của đồ án (run `ab3e8b0b`, `docs/thuc-nghiem.md`), không ước lượng.
- Mô tả cơ chế của hệ thống phải đối chiếu với mã nguồn trước khi viết. Ví dụ quy tắc kiểm trích
  dẫn (`CitationValidator`): một nhận định có căn cứ khi có ít nhất một mã bằng chứng hợp lệ của
  đúng lần phân tích; kết luận chung chỉ bị hạ thành "chưa đủ bằng chứng" khi KHÔNG nhận định nào
  có căn cứ.
- Nhận định nào mà hệ thống chưa làm được thì viết thẳng ra. Ví dụ: bộ kiểm trích dẫn chỉ kiểm
  **mức tồn tại**, còn **mức hỗ trợ** do con người kiểm.

## 4. Tài liệu tham khảo

**Cả quyển tối đa khoảng 20 tài liệu.**

- Trang web của công cụ (SpotBugs, Find Security Bugs, Semgrep, …) đặt ở chú thích chân trang
  `\footnote{\url{...}}`, không đưa vào `.bib`.
- Ý là kiến thức phổ thông thì không trích dẫn.
- Câu nêu số liệu thực nghiệm của người khác mà không có chỗ trong ngân sách tài liệu thì **bỏ cả
  câu**, không để nhận định thiếu nguồn.
- Không tạo trùng khoá đã có. Thêm tài liệu mới thì cập nhật bảng dưới.
- Thông tin bib (tác giả, tập, số trang) viết theo trí nhớ phải được đối chiếu với bài gốc trước khi
  nộp.

Danh sách hiện tại (20, đã chạm ngân sách):

| Khoá | Dùng ở |
|---|---|
| `johnson2013` | 1.3, 2.7, 2.9 |
| `sadowski2015` | 1.3, 2.3, 2.9 |
| `gao2023alce` | 1.1, 1.4, 2.8, 2.9 |
| `sei-llm-adjudicate` | 1.1, 2.5, 2.9 |
| `liu2024lost` | 1.4, 2.6 |
| `lewis2020rag` | 1.4, 2.6, 2.9 |
| `yao2023react` | 1.4, 2.6, 2.9 |
| `rice1953` | 2.1 |
| `moller2024` | 2.1 |
| `hovemeyer2004` | 2.2 |
| `sarif21` | 2.2 |
| `ayewah2008` | 2.3, 2.9 |
| `dijkstra1972` | 2.4 |
| `fan2023llm4se` | 2.5 |
| `ji2023hallucination` | 2.5 |
| `jimenez2024swebench` | 2.6, 2.9 |
| `clelandhuang2014` | 2.8, 2.9 |
| `wu2022hitl` | 2.8 |
| `guo2023mitigating` | 2.9 |
| `mohajer2024chatgpt` | 2.9 |

Chương 3–5 **không thêm tài liệu mới**, chỉ dùng lại các khoá trên. Kiểm định McNemar và Cohen's
kappa ở Chương 4 là kiến thức thống kê phổ thông: chỉ nêu tên, không trích dẫn. Nếu GVHD yêu cầu
nguồn thì thêm hai mục đó (tổng 22).

**Trước khi nộp:** đọc kỹ `sei-llm-adjudicate` (công trình gần nhất). Nếu bài này có dùng bằng
chứng kiểm thử hoặc có kiểm tra trích dẫn độc lập, sửa khoảng trống 1 hoặc 3 ở mục 2.9 cho trung
thực.

## 5. Định dạng

- **Không dùng `\texttt{...}` cho định danh dài** (mã luật, tên hàm, tên lớp dài): chữ đơn cách
  không ngắt dòng được nên tràn lề (đã gặp `Overfull \hbox` ở 1.2). Mô tả bằng lời; mã ngắn như
  `EV-0062`, `priority`, `level` thì được.
- Bảng: `\begin{table}[H]` + `\centering` + `\small` + `\caption` + `\label`, cột `p{...}` với
  tổng độ rộng khoảng 13,8–14 cm, có `\hline` giữa các hàng.
- Nhãn: `chap:`, `sec:`, `tab:`, `fig:` + tên không dấu nối bằng gạch ngang. Tham chiếu bằng
  `Mục~\ref{...}`, `Bảng~\ref{...}`, `Hình~\ref{...}`. Nhãn của mục chưa viết hiện `??` cho tới khi
  viết xong mục đó (bình thường).
- Mỗi file chương trong mẫu đã có sẵn `\chapter{...}` thì không lặp lại.

## 6. Hình

- Sơ đồ vẽ bằng TikZ **cơ bản** (`\node`, `\draw`, toạ độ tuyệt đối, mũi tên `->`), không cần
  `\usetikzlibrary`. Tổng chiều ngang ≤ 14 cm.
- Ảnh chụp màn hình chụp trên VPS sau khi deploy, với dữ liệu run `ab3e8b0b`.
- Khi viết tới mục nào nên có hình thì báo cho người viết biết.

Hình đã có và hình dự kiến:

| Mục | Hình | Loại | Trạng thái |
|---|---|---|---|
| 2.3 | Tập lỗi thật và tập cảnh báo (TP/FP/FN/TN), `fig:tp-fp-fn` | TikZ | Đã có mã |
| 2.6 | Vòng lặp suy luận và hành động, `fig:vong-lap-agent` | TikZ | Đã có mã |
| 2.8 | Chuỗi truy vết, `fig:chuoi-truy-vet` | TikZ | Đã có mã |
| 3.1 | Biểu đồ use case tổng quát, `fig:use-case` (`Hinh/use-case-tong-quat.png`) | PlantUML → PNG | Đã có mã |
| 3.2 | Kiến trúc tổng thể | Sơ đồ | **Bắt buộc** |
| 3.3 | Mô hình thực thể của bằng chứng | Sơ đồ | **Bắt buộc** |
| 3.4 | Pipeline từ tải mã lên tới ghi bằng chứng; cảnh báo nối với mã, test, độ phủ, stack trace | Sơ đồ | **Bắt buộc** |
| 3.6 | Sơ đồ tuần tự một câu hỏi | Sơ đồ | Nên có |
| 3.7 | Màn hình chatbot (câu trả lời có cấu trúc, tiến trình) | Ảnh chụp | Nên có |
| 3.8 | Bấm `EV-...` mở đúng bằng chứng | Ảnh chụp | Nên có |
| 3.9 | Panel đánh giá bốn lựa chọn | Ảnh chụp | Nên có |
| 4.1 | Sơ đồ triển khai lên VPS | Sơ đồ | Nên có |
| 4.7 | Độ chính xác của 3 cấu hình | Biểu đồ cột | **Bắt buộc** |
