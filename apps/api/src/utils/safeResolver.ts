import { handleError } from "./errorHandler.js";


export function safeResolver(fn: Function) {
  return async (parent: any, args: any, ctx: any, info: any) => {
    try {
      return await fn(parent, args, ctx, info);
    } catch (error) {
      throw handleError(error);
    }
  };
}
