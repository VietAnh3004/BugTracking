package vn.hust.datn.evidence.dto;

/**
 * Máy chủ này phân tích được theo những cách nào — để frontend chỉ hiện nút dùng được.
 *
 * <p>Cùng mẫu với {@link AuthConfigResponse}: backend là nơi DUY NHẤT biết sandbox có bật không
 * ({@code ANALYSIS_RUNNER}), nên frontend hỏi chứ không tự khai một biến riêng có thể lệch. Trên VPS
 * sandbox luôn tắt (docs/deploy-vps.md); trước đây nút "Phân tích tự động" vẫn hiện và bấm vào thì
 * nhận 503, trông như hệ thống hỏng.
 *
 * <p>Đường nạp artifact thủ công ({@code POST /snapshots/{id}/analysis-runs}) luôn dùng được nên
 * không có cờ riêng.
 *
 * @param sandbox {@code false} = sandbox tắt hoặc Docker daemon không trả lời; frontend ẩn nút
 *     "Phân tích tự động"
 */
public record AnalysisCapabilitiesResponse(boolean sandbox) {}
