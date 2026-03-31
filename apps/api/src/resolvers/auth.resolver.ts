import { AuthService } from "../services/auth.service.js";
import type { PrismaClient } from "@prisma/client";
import { safeResolver } from "../utils/safeResolver.js";
import type { LoginArgs } from "../types/resolvers.js";
import type { SignupArgs } from "../types/resolvers.js";


export const mutationResolvers = (prisma: PrismaClient) => {
    const authService = new AuthService(prisma);
    return {
        signup: safeResolver(async (_: unknown, args: SignupArgs) => {
            const { email, password, firstName, lastName } = args.input;
            return authService.signup(email, password, firstName, lastName);

        }),
        login: safeResolver(async (_: unknown, args: LoginArgs) => {
            const { email, password } = args.input;
            return authService.login(email, password);
        }),
    };
};