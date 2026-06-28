import * as z from "zod";
import type { Messages } from "@/lib/i18n";
import { Role } from "@repo/types";

export const createLoginSchema = (messages: Messages) =>
    z.object({
        email: z.string().email(messages.auth.invalidMail),
        password: z.string().min(1, messages.auth.requiredPassword),
    });

export const createSignupSchema = (messages: Messages) =>
    z
        .object({
            name: z.string().min(2, messages.auth.signup.errors.required),
            email: z.string().email(messages.auth.signup.errors.email),
            password: z
                .string()
                .min(8, messages.auth.signup.errors.passwordLength),
            confirmPassword: z.string(),
            role: z.nativeEnum(Role).default(Role.USER),
        })
        .refine((data) => data.password === data.confirmPassword, {
            path: ["confirmPassword"],
            message: messages.auth.signup.errors.passwordMatch,
        });