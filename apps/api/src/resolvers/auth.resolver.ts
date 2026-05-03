import { AuthService } from "../services/auth.service.js";
import { safeResolver } from "../utils/safeResolver.js";
import { serialize } from "cookie";
import { accessTokenCookieOptions, refreshTokenCookieOptions } from "../types/auth/cookieOptions.js";
import type { LoginArgs } from "../types/resolvers.js";
import type { SignupArgs } from "../types/resolvers.js";

export const authResolvers = {
    Mutation: {
        signup: safeResolver(async (_: unknown, args: SignupArgs, ctx: any) => {
            const authService = new AuthService(ctx.prisma);
            const { email, password, firstName, lastName } = args.input;
            const result = await authService.signup(email, password, firstName, lastName);

            if (ctx.res) {
                ctx.res.setHeader("Set-Cookie", [
                    serialize("accessToken", result.accessToken, accessTokenCookieOptions),
                    serialize("refreshToken", result.refreshToken, refreshTokenCookieOptions),
                ]);
            }

            return result;
        }),
        login: safeResolver(async (_: unknown, args: LoginArgs, ctx: any) => {
            const authService = new AuthService(ctx.prisma);
            const { email, password } = args.input;
            const result = await authService.login(email, password);

            if (ctx.res) {
                ctx.res.setHeader("Set-Cookie", [
                    serialize("accessToken", result.accessToken, accessTokenCookieOptions),
                    serialize("refreshToken", result.refreshToken, refreshTokenCookieOptions),
                ]);
            }

            return result;
        }),
    }
};