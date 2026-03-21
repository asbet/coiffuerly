import { handleError } from "./errorHandler.js";

type ResolverFn<
  TParent = any,
  TArgs = any,
  TContext = any,
  TInfo = any,
  TResult = any,
> = (
  parent: TParent,
  args: TArgs,
  ctx: TContext,
  info: TInfo,
) => Promise<TResult> | TResult;

export function safeResolver(fn: ResolverFn) {
  return async (parent: any, args: any, ctx: any, info: any) => {
    try {
      return await fn(parent, args, ctx, info);
    } catch (error) {
      const locale = ctx?.locale || "en";
      throw handleError(error, locale);
    }
  };
}
