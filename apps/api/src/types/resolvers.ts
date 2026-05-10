import type { LoginInput } from "../types/login.js";
import type { SignupInput } from "../types/auth.js";

export interface SignupArgs {
  input: SignupInput;
}

export interface LoginArgs {
  input: LoginInput;
}
