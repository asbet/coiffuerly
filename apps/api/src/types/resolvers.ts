import type { SignupInput } from "./auth.js";
import type { LoginInput } from "./login.ts";

export interface SignupArgs {
    input: SignupInput;
}

export interface LoginArgs {
    input: LoginInput
}
