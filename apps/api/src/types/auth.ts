import { Role } from "@repo/types";

export interface SignupInput {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: Role;
}
