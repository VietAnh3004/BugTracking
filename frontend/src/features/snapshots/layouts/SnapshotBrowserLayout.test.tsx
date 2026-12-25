/**
 * Nút phân tích ở đầu trang snapshot theo cấu hình máy chủ (`GET /analysis-capabilities`).
 *
 * Trên VPS sandbox luôn tắt: nút "Phân tích tự động" phải KHÔNG hiện (trước đây hiện ra rồi bấm vào
 * nhận 503), và "Nạp kết quả phân tích" thành nút chính vì đó là lối duy nhất.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';

import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';

import { SnapshotBrowserLayout } from '@/features/snapshots/layouts/SnapshotBrowserLayout';
import { ApiError } from '@/shared/lib/apiClient';
import { createTestQueryClient } from '@/shared/lib/queryClient';
import { buttonClass } from '@/shared/ui/styles';

const getMock = vi.hoisted(() => vi.fn());

vi.mock('@/shared/lib/apiClient', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/shared/lib/apiClient')>();
  return { ...actual, apiClient: { ...actual.apiClient, get: getMock } };
});

type Capabilities = { sandbox: boolean } | 'error' | 'pending';

function mockBackend(capabilities: Capabilities, role: 'OWNER' | 'MEMBER' = 'OWNER') {
  getMock.mockImplementation((path: string) => {
    if (path === '/api/v1/analysis-capabilities') {
      if (capabilities === 'pending') {
        return new Promise(() => {});
      }
      if (capabilities === 'error') {
        return Promise.reject(new ApiError(500, { detail: 'hong' }));
      }
      return Promise.resolve(capabilities);
    }
    if (path === '/api/v1/snapshots/snap-1') {
      return Promise.resolve({
        id: 'snap-1',
        projectId: 'proj-1',
        status: 'READY',
        sourceType: 'ZIP_UPLOAD',
        sourceRef: 'demo.zip',
        fileCount: 1,
        totalSizeBytes: 10,
        createdAt: '2026-12-01T00:00:00Z',
      });
    }
    if (path === '/api/v1/snapshots/snap-1/files') {
      return Promise.resolve([
        { path: 'A.java', parentPath: '', name: 'A.java', entryType: 'FILE', sizeBytes: 10 },
      ]);
    }
    if (path === '/api/v1/projects/proj-1') {
      return Promise.resolve({ id: 'proj-1', name: 'Demo', role });
    }
    if (path === '/api/v1/snapshots/snap-1/analysis-runs') {
      return Promise.resolve({ items: [], page: 0, size: 20, total: 0 });
    }
    return Promise.reject(new Error(`chua khai response cho ${path}`));
  });
}

function renderLayout() {
  const router = createMemoryRouter(
    [{ path: '/snapshots/:snapshotId', element: <SnapshotBrowserLayout /> }],
    { initialEntries: ['/snapshots/snap-1'] },
  );
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

afterEach(() => {
  getMock.mockReset();
});

describe('SnapshotBrowserLayout — nút phân tích', () => {
  it('sandbox tắt thì không có nút "Phân tích tự động", nút nạp là nút chính', async () => {
    mockBackend({ sandbox: false });
    renderLayout();

    const ingest = await screen.findByRole('button', { name: 'Nạp kết quả phân tích' });
    expect(screen.queryByRole('button', { name: 'Phân tích tự động' })).not.toBeInTheDocument();
    expect(ingest).toHaveClass(...buttonClass('primary').split(' '));
  });

  it('sandbox bật thì có cả hai nút, nút nạp lùi về nút phụ', async () => {
    mockBackend({ sandbox: true });
    renderLayout();

    expect(await screen.findByRole('button', { name: 'Phân tích tự động' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Nạp kết quả phân tích' })).toHaveClass(
      ...buttonClass('secondary').split(' '),
    );
  });

  it.each<[string, Capabilities]>([
    ['đang hỏi', 'pending'],
    ['hỏi lỗi', 'error'],
  ])('chưa biết sandbox có bật không (%s) thì không mời bấm nút sandbox', async (_label, cap) => {
    mockBackend(cap);
    renderLayout();

    expect(
      await screen.findByRole('button', { name: 'Nạp kết quả phân tích' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Phân tích tự động' })).not.toBeInTheDocument();
  });

  it('thành viên không phải chủ thì không thấy nút nào dù sandbox bật', async () => {
    mockBackend({ sandbox: true }, 'MEMBER');
    renderLayout();

    expect(await screen.findByRole('navigation', { name: 'Cây file' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Phân tích tự động' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Nạp kết quả phân tích' })).not.toBeInTheDocument();
  });
});
