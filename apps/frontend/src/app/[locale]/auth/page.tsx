"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, User } from "lucide-react";

import { getMessages } from "@/lib/i18n";
import { signup, login } from "@/services/auth";
import { notifyAuthChange } from "@/lib/auth-events";
import { Role } from "@repo/types";

import { AuthError, AuthLayout } from "@/components/auth/auth-layout";
import { AuthSubmitButton } from "@/components/auth/auth-submit-button";
import { SegmentedControl } from "@/ui/segmented-control";
import { Form } from "@/ui/form";
import { getErrorMessage } from "@/utils/get-error-message";
import { FormFieldItem } from "@/components/form";
import { createLoginSchema, createSignupSchema } from "./auth-schema";

export default function AuthPage() {
  type LoginFormValues = z.infer<typeof loginSchema>;
  type SignupFormValues = z.infer<typeof signupSchema>;
  const { locale } = useParams<{ locale: string }>();
  const router = useRouter();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [loading, setLoading] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const messages = getMessages(locale);

  const loginSchema = createLoginSchema(messages);
  const signupSchema = createSignupSchema(messages);

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const signupForm = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: Role.USER,
    },
  });

  async function onLoginSubmit(values: LoginFormValues) {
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
        setGlobalError(
          getErrorMessage(
            data.errors,
            messages.auth.signin.invalidMailOrPassword,
          ),
        );
        return;
      }

      localStorage.setItem("accessToken", data.data.login.accessToken);
      localStorage.setItem("user", JSON.stringify(data.data.login.user));
      localStorage.setItem("refreshToken", data.data.login.refreshToken);
      notifyAuthChange();

      router.push(`/${locale}`);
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

  async function onSignupSubmit(values: SignupFormValues) {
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
        setGlobalError(
          getErrorMessage(
            data.errors,
            locale === "tr"
              ? "Bir şeyler yanlış gitti. Lütfen tekrar deneyin."
              : "Something went wrong. Please try again.",
          ),
        );
        return;
      }

      localStorage.setItem("accessToken", data.data.signup.accessToken);
      localStorage.setItem("user", JSON.stringify(data.data.signup.user));
      localStorage.setItem("refreshToken", data.data.signup.refreshToken);
      notifyAuthChange();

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
    <AuthLayout
      decorative
      contentClassName="space-y-6 overflow-hidden"
      headerExtra={
        <SegmentedControl
          options={[
            { label: "Sign In", value: "signin" },
            { label: "Sign Up", value: "signup" },
          ]}
          value={mode}
          onChange={(val) => {
            setMode(val as "signin" | "signup");
            setGlobalError(null);
          }}
        />
      }
    >
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-2 text-muted-foreground">
            or continue with email
          </span>
        </div>
      </div>

      <AuthError message={globalError} />

      <AnimatePresence mode="wait">
        {mode === "signin" ? (
          <motion.div
            key="signin"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
          >
            <Form {...loginForm}>
              <form
                onSubmit={loginForm.handleSubmit(onLoginSubmit)}
                className="space-y-4"
              >
                <FormFieldItem
                  control={loginForm.control}
                  name="email"
                  label="Email address"
                  type="email"
                  placeholder="Email address"
                  icon={Mail}
                />
                <FormFieldItem
                  control={loginForm.control}
                  name="password"
                  label="Password"
                  type="password"
                  placeholder="Password"
                  icon={Lock}
                />

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <input
                      id="remember-me"
                      type="checkbox"
                      className="h-4 w-4 rounded border-border text-brand-600 focus:ring-brand-500"
                    />
                    <label
                      htmlFor="remember-me"
                      className="text-sm text-muted-foreground"
                    >
                      Remember me
                    </label>
                  </div>
                  <button
                    type="button"
                    className="text-sm font-medium text-brand-600 hover:text-brand-500 dark:text-brand-400"
                  >
                    Forgot password?
                  </button>
                </div>

                <AuthSubmitButton
                  loading={loading}
                  loadingLabel="Signing In..."
                >
                  Sign In
                </AuthSubmitButton>
              </form>
            </Form>
          </motion.div>
        ) : (
          <motion.div
            key="signup"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <Form {...signupForm}>
              <form
                onSubmit={signupForm.handleSubmit(onSignupSubmit)}
                className="space-y-4"
              >
                <FormFieldItem
                  control={signupForm.control}
                  name="name"
                  label="Full Name"
                  type="text"
                  placeholder="Full Name"
                  icon={User}
                />
                <FormFieldItem
                  control={signupForm.control}
                  name="email"
                  label="Email address"
                  type="email"
                  placeholder="Email address"
                  icon={Mail}
                />
                <FormFieldItem
                  control={signupForm.control}
                  name="password"
                  label="Password"
                  type="password"
                  placeholder="Password"
                  icon={Lock}
                />
                <FormFieldItem
                  control={signupForm.control}
                  name="confirmPassword"
                  label="Confirm Password"
                  type="password"
                  placeholder="Confirm Password"
                  icon={Lock}
                />
                <AuthSubmitButton loading={loading} loadingLabel="Creating...">
                  Create Account
                </AuthSubmitButton>
              </form>
            </Form>
          </motion.div>
        )}
      </AnimatePresence>
    </AuthLayout>
  );
}
