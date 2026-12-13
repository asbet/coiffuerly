"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Mail, Lock, User, Scissors } from "lucide-react";

import { getMessages } from "@/lib/i18n";
import { signup } from "@/services/auth";
import { notifyAuthChange } from "@/lib/auth-events";
import { Role } from "@repo/types";

import {
  AuthError,
  AuthFooterLink,
  AuthLayout,
} from "@/components/auth/auth-layout";
import { AuthSubmitButton } from "@/components/auth/auth-submit-button";
import { SegmentedControl } from "@/ui/segmented-control";
import { Form } from "@/ui/form";
import { FormFieldItem } from "@/components/form";
import { createSignupSchema } from "../auth-schema";

export default function SignupPage() {
  const { locale } = useParams<{ locale: string }>();
  const router = useRouter();
  const messages = getMessages(locale);
  const t = messages.auth.signup;

  const [loading, setLoading] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const signupSchema = createSignupSchema(messages);
  type SignupFormValues = z.infer<typeof signupSchema>;

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: Role.USER,
    },
  });

  async function onSubmit(values: SignupFormValues) {
    setLoading(true);
    setGlobalError(null);
    try {
      const [firstName, ...lastNameParts] = values.name.trim().split(" ");
      const lastName = lastNameParts.join(" ");

      const data = await signup(
        {
          email: values.email,
          password: values.password,
          firstName: firstName || values.name,
          lastName: lastName || "",
          role: values.role,
        },
        locale,
      );

      if (data.errors) {
        const error = data.errors[0];
        setGlobalError(
          error.message ||
            (locale === "tr"
              ? "Bir şeyler yanlış gitti. Lütfen tekrar deneyin."
              : "Something went wrong. Please try again."),
        );
        return;
      }

      localStorage.setItem("accessToken", data.data.signup.accessToken);
      localStorage.setItem("user", JSON.stringify(data.data.signup.user));
      localStorage.setItem("refreshToken", data.data.signup.refreshToken);
      notifyAuthChange();

      router.push(`/${locale}?welcome=true`);
    } catch (error) {
      console.error("Signup error:", error);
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
      title={t.title || "Create an account"}
      footer={
        <AuthFooterLink
          prompt="Already have an account?"
          href={`/${locale}/auth/signIn`}
          label="Sign In"
        />
      }
    >
      <AuthError message={globalError} />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="mb-4 space-y-2">
            <label className="text-sm font-medium leading-none text-muted-foreground">
              {locale === "tr"
                ? "Şu şekilde katılmak istiyorum:"
                : "I want to join as"}
            </label>
            <SegmentedControl
              options={[
                {
                  label: locale === "tr" ? "Müşteri" : "Customer",
                  value: Role.USER,
                  icon: User,
                },
                {
                  label: locale === "tr" ? "Kuaför" : "Coiffeur",
                  value: Role.OWNER,
                  icon: Scissors,
                },
              ]}
              value={form.watch("role")}
              onChange={(value) => form.setValue("role", value as Role)}
            />
          </div>

          <FormFieldItem
            control={form.control}
            name="name"
            label={t.fields?.name || "Full Name"}
            type="text"
            placeholder="John Doe"
            icon={User}
          />

          <FormFieldItem
            control={form.control}
            name="email"
            label={t.fields?.email || "Email"}
            type="email"
            placeholder="name@example.com"
            icon={Mail}
          />

          <FormFieldItem
            control={form.control}
            name="password"
            label={t.fields?.password || "Password"}
            type="password"
            placeholder="••••••••"
            icon={Lock}
          />

          <FormFieldItem
            control={form.control}
            name="confirmPassword"
            label={t.fields?.confirmPassword || "Confirm Password"}
            type="password"
            placeholder="••••••••"
            icon={Lock}
          />

          <AuthSubmitButton
            loading={loading}
            loadingLabel="Creating account..."
          >
            {t.fields?.submit || "Create Account"}
          </AuthSubmitButton>
        </form>
      </Form>
    </AuthLayout>
  );
}
