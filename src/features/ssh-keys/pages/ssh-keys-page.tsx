import { useCallback, useMemo, useState } from 'react';
import { Copy, Eye, Plus, RefreshCw, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { DataTable } from '@/components/data-display/data-table';
import { createDataTableColumnHelper } from '@/components/data-display/data-table-helpers';
import { PageHeader } from '@/components/data-display/page-header';
import { EmptyState } from '@/components/feedback/empty-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useSSHKeysQuery } from '@/features/ssh-keys/api/ssh-keys.api';
import { CreateSSHKeyDialog } from '@/features/ssh-keys/components/create-ssh-key-dialog';
import type { SSHKeyItem } from '@/features/ssh-keys/schemas/ssh-key.schema';
import { ApiError } from '@/lib/api-client';

const columnHelper = createDataTableColumnHelper<SSHKeyItem>();

export function SSHKeysPage() {
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [inspectTarget, setInspectTarget] = useState<SSHKeyItem | null>(null);

  const { data, isLoading, isFetching, isError, error, refetch } = useSSHKeysQuery({
    page,
    size: 10,
  });

  const handleCopy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('公钥已复制到剪贴板');
    } catch {
      toast.error('复制失败，请手动查看复制');
    }
  }, []);

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor('id', {
          header: 'ID',
          cell: (info) => (
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-muted-foreground">#{info.getValue()}</span>
              {info.getValue() === 1 ? <Badge variant="secondary">默认部署密钥</Badge> : null}
            </div>
          ),
        }),
        columnHelper.accessor('pub_key', {
          header: '公钥 (Public Key)',
          enableSorting: false,
          cell: (info) => (
            <div className="max-w-lg truncate font-mono text-xs text-muted-foreground">
              {info.getValue()}
            </div>
          ),
        }),
        columnHelper.display({
          id: 'actions',
          header: () => <div className="text-right">操作</div>,
          cell: ({ row }) => (
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setInspectTarget(row.original)}
              >
                <Eye className="mr-1.5 size-3.5" />
                查看
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleCopy(row.original.pub_key)}
              >
                <Copy className="mr-1.5 size-3.5" />
                复制
              </Button>
            </div>
          ),
        }),
      ]),
    [handleCopy],
  );

  const isForbidden = error instanceof ApiError && error.status === 401;

  return (
    <div className="space-y-6">
      <PageHeader
        title="SSH 密钥管理"
        description="生成与分发用于远程部署节点的服务端 SSH 公私钥（仅主管理员 ID=1 可访问）。"
        actions={
          <>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCw className={`mr-2 size-4 ${isFetching ? 'animate-spin' : ''}`} />
              刷新
            </Button>
            <Button onClick={() => setCreateOpen(true)} disabled={isForbidden}>
              <Plus className="mr-2 size-4" />
              生成密钥
            </Button>
          </>
        }
      />

      {isError && isForbidden ? (
        <EmptyState
          icon={ShieldAlert}
          title="无权限访问 SSH 密钥"
          description="后端限制仅主管理员账号 (user_id = 1) 可以查看和创建 SSH 密钥。"
        />
      ) : (
        <DataTable
          columns={columns}
          data={data?.data ?? []}
          loading={isLoading}
          emptyTitle="暂无 SSH 密钥"
          emptyDescription="点击右上角「生成密钥」创建首对服务端 SSH 密钥。"
          pagination={
            data ? { total: data.total, page: data.page, page_size: data.page_size } : undefined
          }
          onPageChange={setPage}
        />
      )}

      <CreateSSHKeyDialog open={createOpen} onOpenChange={setCreateOpen} />

      <Dialog
        open={Boolean(inspectTarget)}
        onOpenChange={(open) => {
          if (!open) setInspectTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>公钥详情 #{inspectTarget?.id}</DialogTitle>
          </DialogHeader>
          <pre className="max-h-60 overflow-auto rounded-lg border bg-muted p-3 font-mono text-xs break-all whitespace-pre-wrap">
            {inspectTarget?.pub_key}
          </pre>
        </DialogContent>
      </Dialog>
    </div>
  );
}
