"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Mail, Lock } from "lucide-react";

import { getMessages } from "@/lib/i18n";
import { login } from "@/services/auth";
import { notifyAuthChange } from "@/lib/auth-events";
import {
  AuthError,
  AuthFooterLink,
  AuthLayout,
} from "@/components/auth/auth-layout";
import { AuthSubmitButton } from "@/components/auth/auth-submit-button";
import { Form } from "@/ui/form";
import { FormFieldItem } from "@/components/form";
import { createLoginSchema } from "../auth-schema";

export default function SignInPage() {
  const { locale } = useParams<{ locale: string }>();
  const router = useRouter();
  const messages = getMessages(locale);
  const t = messages;

  const [loading, setLoading] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const loginSchema = createLoginSchema(messages);
  type LoginFormValues = z.infer<typeof loginSchema>;

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginFormValues) {
    setLoading(true);
    setGlobalError(null);

    try {
      const data = await login(
        {
          email: values.email,
          password: values.password,
        },
        locale,
      );

      if (data.errors) {
        const error = data.errors[0];
        setGlobalError(
          error.message ||
            (locale === "tr"
              ? "Geçersiz e-posta veya şifre."
              : "Invalid email or password."),
        );
        return;
      }

      localStorage.setItem("accessToken", data.data.login.accessToken);
      localStorage.setItem("user", JSON.stringify(data.data.login.user));
      localStorage.setItem("refreshToken", data.data.login.refreshToken);
      notifyAuthChange();

      router.push(`/${locale}?welcome=true`);
    } catch (error) {
      console.error("Login error:", error);
      setGlobalError(
        locale === "tr"
          ? "Bir şeyler yanlış gitti. Lütfen daha sonra tekrar deneyin."
          : "Something went wrong. Please try again later.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title={t.auth.signin.title}
      footer={
        <AuthFooterLink
          prompt="Don't have an account?"
          href={`/${locale}/auth/signup`}
          label="Sign Up"
        />
      }
    >
      <AuthError message={globalError} />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormFieldItem
            control={form.control}
            name="email"
            label={t.auth.signup.fields.email}
            type="email"
            placeholder="name@example.com"
            icon={Mail}
          />

          <FormFieldItem
            control={form.control}
            name="password"
            label={t.auth.signup.fields.password}
            type="password"
            placeholder="••••••••"
            icon={Lock}
          />

          <AuthSubmitButton loading={loading} loadingLabel="Signing In...">
            {t.auth.signin.title}
          </AuthSubmitButton>
        </form>
      </Form>
    </AuthLayout>
  );
}
