import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTheme } from 'next-themes';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { PageHeader } from '@/components/data-display/page-header';
import { LoadingScreen } from '@/components/feedback/loading-screen';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useSettingsQuery, useUpdateSettingsMutation } from '@/features/settings/api/settings.api';
import {
  WorkspaceSettingsSchema,
  type WorkspaceSettings,
} from '@/features/settings/schemas/settings.schema';

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { data, isLoading } = useSettingsQuery();
  const updateMutation = useUpdateSettingsMutation();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<WorkspaceSettings>({
    resolver: zodResolver(WorkspaceSettingsSchema),
    defaultValues: {
      platformName: 'Trader Admin',
      maxDailyDrawdownPct: 5,
      autoHaltOnBreach: true,
      alertWebhookUrl: '',
    },
  });

  useEffect(() => {
    if (data) {
      reset(data);
    }
  }, [data, reset]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  const onSubmit = async (values: WorkspaceSettings) => {
    try {
      await updateMutation.mutateAsync(values);
      toast.success('系统配置已保存');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '保存失败');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="系统设置" description="管理全局风控参数、告警通知及界面外观。" />

      <Tabs defaultValue="general" className="space-y-4">
        <TabsList>
          <TabsTrigger value="general">风控与通知</TabsTrigger>
          <TabsTrigger value="appearance">外观主题</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <form onSubmit={handleSubmit(onSubmit)}>
            <Card className="max-w-2xl">
              <CardHeader>
                <CardTitle>全局风控与告警</CardTitle>
                <CardDescription>配置平台级日内最大回撤熔断阈值及通知通道。</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="platformName">工作区名称</Label>
                  <Input id="platformName" {...register('platformName')} />
                  {errors.platformName ? (
                    <p className="text-xs text-destructive">{errors.platformName.message}</p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="maxDailyDrawdownPct">日内最大回撤阈值 (%)</Label>
                  <Input
                    id="maxDailyDrawdownPct"
                    type="number"
                    step={0.5}
                    {...register('maxDailyDrawdownPct', { valueAsNumber: true })}
                  />
                  {errors.maxDailyDrawdownPct ? (
                    <p className="text-xs text-destructive">{errors.maxDailyDrawdownPct.message}</p>
                  ) : null}
                </div>

                <div className="flex items-center justify-between rounded-lg border p-3.5">
                  <div className="space-y-0.5">
                    <Label htmlFor="autoHaltOnBreach">触发阈值自动熔断</Label>
                    <p className="text-xs text-muted-foreground">
                      当账户日内回撤超过阈值时自动暂停所有运行中策略
                    </p>
                  </div>
                  <Controller
                    name="autoHaltOnBreach"
                    control={control}
                    render={({ field }) => (
                      <Switch
                        id="autoHaltOnBreach"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="alertWebhookUrl">告警 Webhook URL</Label>
                  <Input
                    id="alertWebhookUrl"
                    placeholder="https://hooks.slack.com/services/..."
                    {...register('alertWebhookUrl')}
                  />
                  {errors.alertWebhookUrl ? (
                    <p className="text-xs text-destructive">{errors.alertWebhookUrl.message}</p>
                  ) : null}
                </div>
              </CardContent>
              <CardFooter className="border-t pt-4">
                <Button type="submit" disabled={!isDirty || updateMutation.isPending}>
                  {updateMutation.isPending ? '保存中...' : '保存配置'}
                </Button>
              </CardFooter>
            </Card>
          </form>
        </TabsContent>

        <TabsContent value="appearance">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>界面主题</CardTitle>
              <CardDescription>切换浅色、深色或跟随系统主题。</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              {[
                { key: 'light', label: '浅色模式' },
                { key: 'dark', label: '深色模式' },
                { key: 'system', label: '跟随系统' },
              ].map((item) => (
                <Button
                  key={item.key}
                  type="button"
                  variant={theme === item.key ? 'default' : 'outline'}
                  onClick={() => setTheme(item.key)}
                >
                  {item.label}
                </Button>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
