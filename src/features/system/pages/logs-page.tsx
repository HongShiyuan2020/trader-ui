import { Activity } from 'lucide-react';
import { PageHeader } from '@/components/data-display/page-header';
import { EmptyState } from '@/components/feedback/empty-state';

export function LogsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="执行日志" description="检索策略信号、下单回执及系统审计记录。" />
      <EmptyState
        icon={Activity}
        title="暂无待处理的审计日志"
        description="当策略产生真实下单信号或风控触发拦截时，明细将汇总于此。"
      />
    </div>
  );
}
