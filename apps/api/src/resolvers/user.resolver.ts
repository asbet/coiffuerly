import { safeResolver } from "../utils/safeResolver.js";

export const userResolvers = {
    Query: {
        me: safeResolver(async (_: unknown, __: unknown, ctx: any) => {
            if (!ctx.user) return null;
            
            return {
                ...ctx.user,
                createdAt: ctx.user.createdAt.toISOString(),
                updatedAt: ctx.user.updatedAt.toISOString(),
            };
        }),
    }
};
