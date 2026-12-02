import { useCallback, useMemo, useState } from 'react';
import { Copy, Eye, Plus, RefreshCw, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { DataTable } from '@/components/data-display/data-table';
import { createDataTableColumnHelper } from '@/components/data-display/data-table-helpers';
import { PageHeader } from '@/components/data-display/page-header';
import { EmptyState } from '@/components/feedback/empty-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useScriptsQuery } from '@/features/scripts/api/scripts.api';
import { CreateScriptDialog } from '@/features/scripts/components/create-script-dialog';
import { scriptTypeLabel, type ScriptItem } from '@/features/scripts/schemas/script.schema';
import { ApiError } from '@/lib/api-client';

const columnHelper = createDataTableColumnHelper<ScriptItem>();

export function ScriptsPage() {
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [inspectTarget, setInspectTarget] = useState<ScriptItem | null>(null);

  const { data, isLoading, isFetching, isError, error, refetch } = useScriptsQuery({
    page,
    size: 10,
  });

  const handleCopy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('脚本内容已复制到剪贴板');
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
            <span className="font-mono text-xs text-muted-foreground">#{info.getValue()}</span>
          ),
        }),
        columnHelper.accessor('name', {
          header: '脚本名称',
          cell: (info) => <span className="font-medium">{info.getValue()}</span>,
        }),
        columnHelper.accessor('typ', {
          header: '类型',
          cell: (info) => <Badge variant="outline">{scriptTypeLabel[info.getValue()]}</Badge>,
        }),
        columnHelper.accessor('script', {
          header: '脚本预览',
          enableSorting: false,
          cell: (info) => (
            <div className="max-w-md truncate font-mono text-xs text-muted-foreground">
              {info.getValue().replace(/\s+/g, ' ').trim()}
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
                onClick={() => handleCopy(row.original.script)}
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
        title="脚本管理"
        description="管理用于节点与服务器自动化运维的脚本模板（仅主管理员 ID=1 可访问）。"
        actions={
          <>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCw className={`mr-2 size-4 ${isFetching ? 'animate-spin' : ''}`} />
              刷新
            </Button>
            <Button onClick={() => setCreateOpen(true)} disabled={isForbidden}>
              <Plus className="mr-2 size-4" />
              新建脚本
            </Button>
          </>
        }
      />

      {isError && isForbidden ? (
        <EmptyState
          icon={ShieldAlert}
          title="无权限访问脚本管理"
          description="后端限制仅主管理员账号 (user_id = 1) 可以查看和创建脚本。"
        />
      ) : (
        <DataTable
          columns={columns}
          data={data?.data ?? []}
          loading={isLoading}
          emptyTitle="暂无脚本"
          emptyDescription="点击右上角「新建脚本」录入第一份运维脚本。"
          pagination={
            data ? { total: data.total, page: data.page, page_size: data.page_size } : undefined
          }
          onPageChange={setPage}
        />
      )}

      <CreateScriptDialog open={createOpen} onOpenChange={setCreateOpen} />

      <Dialog
        open={Boolean(inspectTarget)}
        onOpenChange={(open) => {
          if (!open) setInspectTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <span>{inspectTarget?.name}</span>
              {inspectTarget ? (
                <Badge variant="outline">{scriptTypeLabel[inspectTarget.typ]}</Badge>
              ) : null}
            </DialogTitle>
          </DialogHeader>
          <pre className="max-h-96 overflow-auto rounded-lg border bg-muted p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap">
            {inspectTarget?.script}
          </pre>
          <DialogFooter>
            {inspectTarget ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => handleCopy(inspectTarget.script)}
              >
                <Copy className="mr-1.5 size-3.5" />
                复制脚本
              </Button>
            ) : null}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
