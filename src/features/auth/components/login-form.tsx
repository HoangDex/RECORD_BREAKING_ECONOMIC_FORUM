"use client";

import { useState, useTransition } from "react";
import Link from "@/components/ui/app-link";
import { useReplaceWithLoading } from "@/components/ui/navigation-loading";
import { useSiteBrand } from "@/features/site-settings/components/site-brand-provider";
import { BrandLogo } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { loginAction } from "../actions/auth-actions";

export function LoginForm() {
  const brand = useSiteBrand();
  const replace = useReplaceWithLoading();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  function submit(data: FormData) {
    setError(undefined);
    startTransition(async () => {
      const result = await loginAction({
        email: String(data.get("email") ?? ""),
        password: String(data.get("password") ?? ""),
      });
      if (!result.success) {
        setError(result.error || "Không thể đăng nhập");
        return;
      }
      replace("/admin/dashboard");
    });
  }

  return (
    <Card className="border-accent/40 bg-card shadow-xl">
      <CardHeader className="justify-items-center gap-3 text-center">
        <BrandLogo size="lg" />
        <CardTitle className="font-serif text-2xl font-bold text-brand-primary-text">
          Đăng nhập CMS{brand?.shortName ? ` ${brand.shortName}` : ""}
        </CardTitle>
        <CardDescription>{brand?.slogan || "Dành cho quản trị viên và biên tập viên."}</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={submit} className="space-y-4">
          <label className="block space-y-1.5 text-sm font-medium">
            <span>Email</span>
            <Input name="email" type="email" autoComplete="username" required />
          </label>
          <label className="block space-y-1.5 text-sm font-medium">
            <span>Mật khẩu</span>
            <Input name="password" type="password" autoComplete="current-password" required />
          </label>
          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" loading={isPending} className="w-full">
            {isPending ? "Đang đăng nhập…" : "Đăng nhập"}
          </Button>
        </form>
        <Link href="/" className="mt-4 block text-center text-sm text-brand-primary-text hover:underline">
          Về trang chủ
        </Link>
      </CardContent>
    </Card>
  );
}
