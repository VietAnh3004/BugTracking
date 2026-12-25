/** Lời gọi API cảnh báo tĩnh. Kiểu lấy từ `api-types.ts` nên FE/BE không thể lệch shape. */

import { apiClient } from '@/shared/lib/apiClient';
import { uploadForm } from '@/shared/lib/uploadClient';

import type { components } from '@/shared/lib/api-types';

export type AnalysisRun = components['schemas']['AnalysisRunResponse'];
export type Warning = components['schemas']['WarningView'];
export type WarningPage = components['schemas']['PageResponseWarningView'];
export type AnalysisRunPage = components['schemas']['PageResponseAnalysisRunResponse'];
export type LinkRebuild = components['schemas']['LinkRebuildResponse'];
export type AnalysisCapabilities = components['schemas']['AnalysisCapabilitiesResponse'];

export type WarningTool = Warning['tool'];
export type WarningSeverity = Warning['severityNormalized'];

export interface WarningFilters {
  tool?: WarningTool;
  severity?: WarningSeverity;
  filePath?: string;
}

export function listAnalysisRuns(snapshotId: string): Promise<AnalysisRunPage> {
  return apiClient.get<AnalysisRunPage>(`/api/v1/snapshots/${snapshotId}/analysis-runs`);
}

export function getAnalysisRun(runId: string): Promise<AnalysisRun> {
  return apiClient.get<AnalysisRun>(`/api/v1/analysis-runs/${runId}`);
}

/**
 * Máy chủ có chạy được sandbox không. Trên VPS sandbox luôn tắt, nên nút "Phân tích tự động" phải
 * ẩn theo câu trả lời này thay vì hiện ra rồi trả 503.
 */
export function getAnalysisCapabilities(): Promise<AnalysisCapabilities> {
  return apiClient.get<AnalysisCapabilities>('/api/v1/analysis-capabilities');
}

/**
 * Cho backend tự chạy analyzer trong Docker sandbox. BẤT ĐỒNG BỘ: trả ngay (202) một run `RUNNING`,
 * người gọi theo dõi bằng `getAnalysisRun` cho tới khi nó rời `RUNNING`.
 */
export function startSandboxRun(snapshotId: string): Promise<AnalysisRun> {
  return apiClient.post<AnalysisRun>(`/api/v1/snapshots/${snapshotId}/analysis-runs/sandbox`);
}

/**
 * Tính lại toàn bộ liên kết bằng chứng của một run, KHÔNG chạy lại analyzer. Đồng bộ: trả kết quả
 * ngay (thao tác thuần DB). Evidence ID không đổi — chỉ các liên kết giữa chúng được dựng lại.
 */
export function rebuildLinks(runId: string): Promise<LinkRebuild> {
  return apiClient.post<LinkRebuild>(`/api/v1/analysis-runs/${runId}/links/rebuild`);
}

/**
 * Nạp artifact analyzer. MỌI file đi chung field lặp `artifacts` — backend chọn parser theo NỘI
 * DUNG file, không theo tên field hay tên file (xem Javadoc `AnalysisRunController.ingest`).
 *
 * Trả 201 kể cả khi run ra `FAILED`: người gọi phải đọc `status`, không được coi "không ném lỗi"
 * là thành công.
 */
export function ingestArtifacts(
  snapshotId: string,
  files: File[],
  onProgress?: (percent: number) => void,
): Promise<AnalysisRun> {
  const formData = new FormData();
  for (const file of files) {
    formData.append('artifacts', file);
  }
  return uploadForm<AnalysisRun>(`/api/v1/snapshots/${snapshotId}/analysis-runs`, formData, {
    onProgress,
  });
}

/**
 * KHÔNG gửi tham số `sort`: thứ tự đã cố định theo `warning.severity_rank` ở tầng SQL. Sắp theo
 * `severityNormalized` (chuỗi) sẽ ra HIGH, INFO, LOW, MEDIUM — sai mà nhìn qua không thấy vì HIGH
 * vẫn đứng đầu. Backend cũng chủ động bỏ `sort` nếu client cứ gửi.
 */
export function listWarnings(
  runId: string,
  filters: WarningFilters = {},
  page = 0,
  size = 50,
): Promise<WarningPage> {
  const params = new URLSearchParams({ page: String(page), size: String(size) });
  if (filters.tool !== undefined) {
    params.set('tool', filters.tool);
  }
  if (filters.severity !== undefined) {
    params.set('severity', filters.severity);
  }
  if (filters.filePath !== undefined && filters.filePath !== '') {
    params.set('filePath', filters.filePath);
  }
  return apiClient.get<WarningPage>(`/api/v1/analysis-runs/${runId}/warnings?${params.toString()}`);
}
