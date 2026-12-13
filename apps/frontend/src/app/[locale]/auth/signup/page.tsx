"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import { Loader2, Mail, Lock, User, ArrowRight, Scissors } from "lucide-react";

import { getMessages } from "@/lib/i18n";
import { signup } from "@/services/auth";
import { notifyAuthChange } from "@/lib/auth-events";
import { Role } from "@repo/types";

import { Button } from "@/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/ui/card";
import { Form } from "@/ui/form";
import { Alert, AlertDescription } from "@/ui/alert";
import { FormFieldItem } from "@/components/form";
import { createSignupSchema } from "../auth-schema";
import Brand from "@/components/brand";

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
    <div className="min-h-screen w-full flex items-center justify-center p-4 auth-gradient">
      <div className="absolute inset-0 bg-grid-slate-100/50 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] dark:bg-grid-slate-700/10 -z-10" />

      <Card className="w-full max-w-md glass-card">
        <CardHeader className="space-y-4 text-center pb-2">
          <Brand />

          <CardTitle className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t.title || "Create an account"}
          </CardTitle>
        </CardHeader>

        <CardContent className="pt-4">
          {globalError && (
            <Alert variant="destructive" className="mb-6">
              <AlertDescription>{globalError}</AlertDescription>
            </Alert>
          )}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2 mb-4">
                <label className="text-sm font-medium leading-none text-slate-700 dark:text-slate-300">
                  {locale === "tr" ? "Şu şekilde katılmak istiyorum:" : "I want to join as"}
                </label>
                <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => form.setValue("role", Role.USER)}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-lg transition-all ${
                      form.watch("role") === Role.USER
                        ? "bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-400 shadow-sm"
                        : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                    }`}
                  >
                    <User className="w-4 h-4" />
                    {locale === "tr" ? "Müşteri" : "Customer"}
                  </button>
                  <button
                    type="button"
                    onClick={() => form.setValue("role", Role.OWNER)}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-lg transition-all ${
                      form.watch("role") === Role.OWNER
                        ? "bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-400 shadow-sm"
                        : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                    }`}
                  >
                    <Scissors className="w-4 h-4" />
                    {locale === "tr" ? "Kuaför" : "Coiffeur"}
                  </button>
                </div>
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

              <Button
                type="submit"
                className="w-full h-10 bg-brand-600 hover:bg-brand-700 text-white shadow-lg transition-all duration-200"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  <>
                    {t.fields?.submit || "Create Account"}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </form>
          </Form>
        </CardContent>

        <CardFooter className="flex flex-col space-y-4 border-t border-[hsl(var(--social-border))] bg-slate-50/50 dark:bg-slate-950/20 p-6 rounded-b-xl">
          <div className="text-sm text-center text-slate-500 dark:text-slate-400">
            Already have an account?{" "}
            <Link
              href={`/${locale}/auth/signIn`}
              className="text-brand-600 dark:text-brand-400 font-semibold hover:underline transition-colors"
            >
              Sign In
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
