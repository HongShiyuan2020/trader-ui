import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { CandlestickChart } from 'lucide-react';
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
import { env } from '@/config/env';
import { useLoginMutation } from '@/features/auth/api/auth.api';
import { LoginInputSchema, type LoginInput } from '@/features/auth/schemas/auth.schema';
import { useAuthStore } from '@/stores/auth-store';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setSession = useAuthStore((s) => s.setSession);
  const loginMutation = useLoginMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(LoginInputSchema),
    defaultValues: {
      email: 'admin@trader.local',
      password: 'password123',
    },
  });

  const redirectTo =
    (location.state as { from?: string } | null)?.from &&
    (location.state as { from?: string }).from !== '/login'
      ? (location.state as { from: string }).from
      : '/';

  const onSubmit = async (values: LoginInput) => {
    try {
      const response = await loginMutation.mutateAsync(values);
      setSession(response.token, response.user);
      toast.success(`欢迎回来，${response.user.name}`);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '登录失败，请检查账号密码');
    }
  };

  return (
    <Card className="w-full max-w-md shadow-sm">
      <CardHeader className="space-y-2 text-center">
        <div className="mx-auto flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <CandlestickChart className="size-5" />
        </div>
        <CardTitle className="text-xl">{env.VITE_APP_NAME}</CardTitle>
        <CardDescription>登录交易管理后台以监控策略运行与风控指标</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">邮箱</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="name@company.com"
              {...register('email')}
            />
            {errors.email ? (
              <p className="text-xs text-destructive">{errors.email.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">密码</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              {...register('password')}
            />
            {errors.password ? (
              <p className="text-xs text-destructive">{errors.password.message}</p>
            ) : null}
          </div>

          {env.VITE_ENABLE_MOCK ? (
            <div className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
              演示模式已开启，已预填管理员测试账号（可直接点击登录）。
            </div>
          ) : null}
        </CardContent>
        <CardFooter className="pt-2">
          <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
            {loginMutation.isPending ? '登录中...' : '登录管理后台'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
