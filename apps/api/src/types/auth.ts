import { SignupRole } from "@repo/types";

export interface SignupInput {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  role?: SignupRole;
}
