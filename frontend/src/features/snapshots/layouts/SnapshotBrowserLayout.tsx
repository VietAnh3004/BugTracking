/**
 * Khung duyệt snapshot: cây file bên trái, nội dung file bên phải (`Outlet`).
 *
 * Cây file đặt Ở ĐÂY chứ không trong `SourceViewerPage` vì layout route KHÔNG bị unmount khi đổi
 * route con — nhờ vậy chuyển từ file này sang file khác vẫn giữ nguyên thư mục đang mở và vị trí
 * cuộn của cây. Nếu cây nằm trong trang, mỗi lần bấm một file là cây dựng lại từ đầu và người dùng
 * mất chỗ đang đứng.
 */

import { useState } from 'react';
import { Link, Outlet, useParams } from 'react-router-dom';

import { useProject } from '@/features/projects/hooks/useProjects';
import { FileTree } from '@/features/snapshots/components/FileTree';
import { useSnapshot, useSnapshotFiles } from '@/features/snapshots/hooks/useSnapshots';
import { buildFileTree } from '@/features/snapshots/lib/buildFileTree';
import { fromRouteParam } from '@/features/snapshots/lib/filePathUrl';
import { ArtifactUploadPanel } from '@/features/warnings/components/ArtifactUploadPanel';
import { SandboxRunButton, SandboxRunStatus } from '@/features/warnings/components/SandboxRun';
import {
  useAnalysisCapabilities,
  useAnalysisRuns,
  useSandboxRun,
} from '@/features/warnings/hooks/useWarnings';
import { ApiError } from '@/shared/lib/apiClient';
import { ErrorState, LoadingState } from '@/shared/ui/states';
import { IconAlert, IconUpload } from '@/shared/ui/icons';
import { PageHeader } from '@/shared/ui/PageHeader';
import { StatusBadge } from '@/shared/ui/StatusBadge';
import { buttonClass, CARD } from '@/shared/ui/styles';

export function SnapshotBrowserLayout() {
  const params = useParams<{ snapshotId: string; '*': string }>();
  const snapshotId = params.snapshotId ?? '';
  const activePath = fromRouteParam(params['*']);

  const snapshot = useSnapshot(snapshotId);
  const files = useSnapshotFiles(snapshotId);
  const [showIngest, setShowIngest] = useState(false);
  const sandbox = useSandboxRun(snapshotId);
  // Nút chạy/nạp phân tích chỉ cho chủ dự án. Chưa biết vai trò thì coi như KHÔNG phải chủ: thành
  // viên không được thấy nút hiện ra rồi biến mất.
  const project = useProject(snapshot.data?.projectId ?? '');
  const isOwner = project.data?.role === 'OWNER';
  // Sandbox tắt (luôn vậy trên VPS) thì không mời bấm một nút chỉ trả 503. Đang hỏi hoặc hỏi lỗi
  // cũng coi như tắt: nút nạp artifact vẫn luôn dùng được, còn nút sandbox thì không chắc.
  const capabilities = useAnalysisCapabilities();
  const sandboxAvailable = capabilities.data?.sandbox === true;

  if (snapshot.isPending || files.isPending) {
    return <LoadingState label="Đang tải cây file…" shape="lines" rows={10} />;
  }

  if (files.isError) {
    return <SnapshotLoadError error={files.error} />;
  }
  if (snapshot.isError) {
    return <SnapshotLoadError error={snapshot.error} />;
  }

  const tree = buildFileTree(files.data);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        back={{ to: `/projects/${snapshot.data.projectId}`, label: 'Về dự án' }}
        title={snapshot.data.sourceRef ?? snapshot.data.id}
        meta={
          <span className="text-ink-muted text-sm">
            {snapshot.data.fileCount} file · snapshot{' '}
            <code className="font-mono text-xs">{snapshot.data.id.slice(0, 8)}</code>
          </span>
        }
        actions={
          <>
            <LatestRunLink snapshotId={snapshotId} />
            {!isOwner || showIngest ? null : (
              <button
                type="button"
                onClick={() => setShowIngest(true)}
                // Không có sandbox thì đây là lối DUY NHẤT để phân tích, nên nó là nút chính.
                className={buttonClass(sandboxAvailable ? 'secondary' : 'primary')}
              >
                <IconUpload className="size-4" />
                Nạp kết quả phân tích
              </button>
            )}
            {isOwner && sandboxAvailable ? <SandboxRunButton sandbox={sandbox} /> : null}
          </>
        }
      />

      <SandboxRunStatus sandbox={sandbox} snapshotId={snapshotId} />

      {showIngest ? (
        <ArtifactUploadPanel snapshotId={snapshotId} onClose={() => setShowIngest(false)} />
      ) : null}

      {/* Cây cuộn độc lập với nội dung file: repo vài trăm file thì cột trái luôn dài hơn màn hình. */}
      <div className="grid items-start gap-4 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
        <nav
          aria-label="Cây file"
          className={`${CARD} max-h-[calc(100vh-5rem)] overflow-auto p-1.5 md:sticky md:top-16`}
        >
          <p className="text-ink-subtle text-2xs m-0 px-2 pt-1 pb-1.5 font-medium tracking-wider uppercase">
            Tệp tin
          </p>
          <FileTree nodes={tree} snapshotId={snapshotId} activePath={activePath} />
        </nav>

        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

/**
 * Lối vào màn hình cảnh báo. Không render gì khi snapshot chưa có lần phân tích nào — một link
 * dẫn tới danh sách rỗng còn khó hiểu hơn là không có link.
 *
 * Lấy run MỚI NHẤT (backend đã sắp `started_at DESC`) chứ không bắt người dùng chọn: đợt này mỗi
 * snapshot thường chỉ có một run, và một màn hình chọn run cho một phần tử là nghi thức thừa.
 *
 * Bỏ qua run RUNNING/FAILED: màn hình cảnh báo trả 409 cho cả hai. Từ khi có phân tích tự động,
 * run mới nhất rất hay là run đang chạy — trỏ vào nó là dẫn người dùng tới một trang lỗi.
 */
function LatestRunLink({ snapshotId }: { snapshotId: string }) {
  const runs = useAnalysisRuns(snapshotId);
  const latest = runs.data?.items.find(
    (run) => run.status === 'SUCCEEDED' || run.status === 'SUCCEEDED_CLEAN',
  );
  if (latest === undefined) {
    return null;
  }
  return (
    <Link
      to={`/snapshots/${snapshotId}/runs/${latest.id}/warnings`}
      className={buttonClass('secondary')}
    >
      <IconAlert className="text-warning size-4" />
      Cảnh báo ({latest.findingCount})
    </Link>
  );
}

function SnapshotLoadError({ error }: { error: unknown }) {
  if (error instanceof ApiError && error.problem.type?.endsWith('snapshot-not-ready') === true) {
    // 409 chứ không phải danh sách rỗng: phân biệt "chưa giải nén xong" với "đúng là rỗng".
    return <StatusBadge tone="warning" label="Snapshot chưa giải nén xong, thử lại sau ít phút." />;
  }
  if (error instanceof ApiError && error.status === 404) {
    return (
      <ErrorState
        title="Không tìm thấy snapshot này."
        hint="Snapshot có thể đã bị xoá cùng dự án. Quay lại danh sách dự án để mở lại."
      />
    );
  }
  return (
    <ErrorState
      title="Không tải được snapshot."
      hint="Kiểm tra trạng thái backend ở chân trang rồi tải lại trang."
    />
  );
}
