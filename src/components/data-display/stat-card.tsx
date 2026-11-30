import type { LucideIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string;
  delta?: string;
  deltaType?: 'positive' | 'negative' | 'neutral';
  icon: LucideIcon;
  description?: string;
}

export function StatCard({
  title,
  value,
  delta,
  deltaType = 'neutral',
  icon: Icon,
  description,
}: StatCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="size-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold tracking-tight tabular-nums">{value}</div>
        {(delta || description) && (
          <p className="mt-1 text-xs text-muted-foreground">
            {delta ? (
              <span
                className={cn(
                  'mr-1.5 font-medium',
                  deltaType === 'positive' && 'text-emerald-600 dark:text-emerald-400',
                  deltaType === 'negative' && 'text-destructive',
                )}
              >
                {delta}
              </span>
            ) : null}
            {description}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
