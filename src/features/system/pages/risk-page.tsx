import { ShieldCheck } from 'lucide-react';
import { PageHeader } from '@/components/data-display/page-header';
import { EmptyState } from '@/components/feedback/empty-state';

export function RiskPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="实时风控" description="监控多账户敞口、保证金率与实时异常告警。" />
      <EmptyState
        icon={ShieldCheck}
        title="风控规则引擎已就绪"
        description="接入实时行情与账户持仓流后，将在此展示敞口限额与风险预警详情。"
      />
    </div>
  );
}
