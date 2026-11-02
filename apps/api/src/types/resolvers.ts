import type { LoginInput } from "../types/login.js";
import type { SignupInput } from "../types/auth.js";
export type { GraphQLContext } from "./context.js";

export interface SignupArgs {
  input: SignupInput;
}

export interface LoginArgs {
  input: LoginInput;
}
