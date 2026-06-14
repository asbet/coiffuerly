"use client";

import { useState } from "react";
import { type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { Eye, EyeOff, type LucideIcon } from "lucide-react";

import { Input } from "@/ui/input";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/ui/form";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

type FieldType = "text" | "email" | "password" | "number" | "tel";

interface FormFieldItemProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> {
  /** react-hook-form control object */
  control: Control<TFieldValues>;
  /** Field name (must match schema key) */
  name: TName;
  /** Label displayed above the input */
  label: string;
  /** Input placeholder text */
  placeholder?: string;
  /** Input type — password fields get an automatic show/hide toggle */
  type?: FieldType;
  /** Optional leading icon (Lucide component) */
  icon?: LucideIcon;
  /** Extra className forwarded to the Input element */
  inputClassName?: string;
  /** Whether the field is disabled */
  disabled?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Shared, reusable form field that wraps react-hook-form's FormField together
 * with FormItem / FormLabel / FormControl / FormMessage.
 *
 * Usage example:
 * ```tsx
 * <FormFieldItem
 *   control={form.control}
 *   name="email"
 *   label="Email address"
 *   type="email"
 *   placeholder="you@example.com"
 *   icon={Mail}
 * />
 * ```
 */
export function FormFieldItem<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  control,
  name,
  label,
  placeholder,
  type = "text",
  icon: Icon,
  inputClassName,
  disabled,
}: FormFieldItemProps<TFieldValues, TName>) {
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";
  const resolvedType = isPassword ? (showPassword ? "text" : "password") : type;

  const baseInputClass =
    "bg-[hsl(var(--input-glass))] border-[hsl(var(--border-glass))] focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all";

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="text-gray-700 dark:text-gray-300">
            {label}
          </FormLabel>
          <FormControl>
            <div className="relative">
              {/* Leading icon */}
              {Icon && (
                <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              )}

              <Input
                type={resolvedType}
                placeholder={placeholder}
                disabled={disabled}
                className={[
                  Icon ? "pl-10" : "pl-3",
                  isPassword ? "pr-10" : "pr-3",
                  baseInputClass,
                  inputClassName,
                ]
                  .filter(Boolean)
                  .join(" ")}
                {...field}
              />

              {/* Trailing show/hide toggle for password fields */}
              {isPassword && (
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 focus:outline-none"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              )}
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
