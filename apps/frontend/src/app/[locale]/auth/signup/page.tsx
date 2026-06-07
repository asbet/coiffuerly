"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import {
  Loader2,
  Mail,
  Lock,
  User,
  ArrowRight,
} from "lucide-react";

import { getMessages } from "@/lib/i18n";
import { signup } from "@/services/auth";

import { Button } from "@/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/ui/card";
import { Form } from "@/ui/form";
import { Alert, AlertDescription } from "@/ui/alert";
import { FormFieldItem } from "@/components/form";

const signupSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Please enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

type SignupFormValues = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const { locale } = useParams<{ locale: string }>();
  const router = useRouter();
  const messages = getMessages(locale);
  const t = messages.auth.signup;

  const [loading, setLoading] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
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

      router.push(`/${locale}`);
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
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] -z-10" />

      <Card className="w-full max-w-md shadow-2xl border-0 bg-white/80 backdrop-blur-xl ring-1 ring-slate-900/5">
        <CardHeader className="space-y-1 text-center pb-2">
          <div className="flex justify-center mb-4">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <User className="h-6 w-6" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight text-slate-900">
            {t.title || "Create an account"}
          </CardTitle>
          <CardDescription className="text-slate-500">
            Enter your details below to create your account
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-4">
          {globalError && (
            <Alert variant="destructive" className="mb-6">
              <AlertDescription>{globalError}</AlertDescription>
            </Alert>
          )}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                className="w-full mt-6 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-lg shadow-indigo-200 transition-all duration-200"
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

        <CardFooter className="flex flex-col space-y-4 border-t bg-slate-50/50 p-6 rounded-b-xl">
          <div className="text-sm text-center text-slate-500">
            Already have an account?{" "}
            <Link
              href={`/${locale}/auth/signIn`}
              className="text-indigo-600 hover:text-indigo-700 font-semibold hover:underline transition-colors"
            >
              Sign in
            </Link>
          </div>
        </CardFooter>
      </Card>

      {/* Decorative elements */}
      <div className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-200/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-indigo-200/30 rounded-full blur-3xl pointer-events-none" />
    </div>
  );
}
