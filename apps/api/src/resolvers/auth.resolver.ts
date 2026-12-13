import { AuthService } from "../services/auth.service.js";
import { safeResolver } from "../utils/safeResolver.js";
import { serialize, parse } from "cookie";
import { throwError } from "../utils/errors.js";
import { accessTokenCookieOptions, refreshTokenCookieOptions } from "../types/auth/cookieOptions.js";
import type { LoginArgs, SignupArgs, GraphQLContext } from "../types/resolvers.js";

export const authResolvers = {
    Mutation: {
        signup: safeResolver(async (_: unknown, args: SignupArgs, ctx: GraphQLContext) => {
            const authService = new AuthService(ctx.prisma);
            const { email, password, firstName, lastName, role } = args.input;
            const result = await authService.signup(email, password, firstName, lastName, role);

            if (ctx.res) {
                ctx.res.setHeader("Set-Cookie", [
                    serialize("accessToken", result.accessToken, accessTokenCookieOptions),
                    serialize("refreshToken", result.refreshToken, refreshTokenCookieOptions),
                ]);
            }

            return result;
        }),
        login: safeResolver(async (_: unknown, args: LoginArgs, ctx: GraphQLContext) => {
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
        logout: safeResolver(async (_: unknown, __: unknown, ctx: GraphQLContext) => {
            if (!ctx.user) throwError("UNAUTHORIZED");

            const authService = new AuthService(ctx.prisma);
            await authService.logout(ctx.user.id);

            if (ctx.res) {
                ctx.res.setHeader("Set-Cookie", [
                    serialize("accessToken", "", { ...accessTokenCookieOptions, maxAge: 0 }),
                    serialize("refreshToken", "", { ...refreshTokenCookieOptions, maxAge: 0 }),
                ]);
            }
            return true;
        }),
        refreshToken: safeResolver(async (_: unknown, __: unknown, ctx: GraphQLContext) => {
            const cookies = parse(ctx.request.headers.get("cookie") || "");
            const token = cookies.refreshToken;

            if (!token) throwError("UNAUTHORIZED");

            const authService = new AuthService(ctx.prisma);
            const result = await authService.refreshTokens(token);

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
