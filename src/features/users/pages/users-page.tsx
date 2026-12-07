import { useMemo, useState } from 'react';
import { Package, Plus, RefreshCw } from 'lucide-react';
import { DataTable } from '@/components/data-display/data-table';
import { createDataTableColumnHelper } from '@/components/data-display/data-table-helpers';
import { PageHeader } from '@/components/data-display/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useUsersQuery } from '@/features/users/api/users.api';
import { CreateUserDialog } from '@/features/users/components/create-user-dialog';
import { UserPlansDialog } from '@/features/users/components/user-plans-dialog';
import type { UserItem } from '@/features/users/schemas/user.schema';

const columnHelper = createDataTableColumnHelper<UserItem>();

export function UsersPage() {
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [plansTarget, setPlansTarget] = useState<UserItem | null>(null);

  const { data, isLoading, isFetching, refetch } = useUsersQuery({ page, size: 10 });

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
          header: '用户名',
          cell: (info) => <span className="font-medium">{info.getValue()}</span>,
        }),
        columnHelper.display({
          id: 'role',
          header: '权限标识',
          cell: ({ row }) =>
            row.original.id === 1 ? (
              <Badge>超级管理员</Badge>
            ) : (
              <Badge variant="outline">普通用户</Badge>
            ),
        }),
        columnHelper.display({
          id: 'actions',
          header: () => <div className="text-right">操作</div>,
          cell: ({ row }) => (
            <div className="flex justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPlansTarget(row.original)}
              >
                <Package className="mr-1.5 size-3.5" />
                已购套餐
              </Button>
            </div>
          ),
        }),
      ]),
    [],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="用户管理"
        description="管理系统账号与用户套餐订阅（仅 ID=1 的超级管理员拥有 SSH 密钥、脚本及全局分配权限）。"
        actions={
          <>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCw className={`mr-2 size-4 ${isFetching ? 'animate-spin' : ''}`} />
              刷新
            </Button>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="mr-2 size-4" />
              创建用户
            </Button>
          </>
        }
      />

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        loading={isLoading}
        emptyTitle="暂无用户"
        emptyDescription="点击右上角「创建用户」添加账号。"
        pagination={
          data ? { total: data.total, page: data.page, page_size: data.page_size } : undefined
        }
        onPageChange={setPage}
      />

      <CreateUserDialog open={createOpen} onOpenChange={setCreateOpen} />
      <UserPlansDialog
        user={plansTarget}
        onOpenChange={(open) => {
          if (!open) setPlansTarget(null);
        }}
      />
    </div>
  );
}
