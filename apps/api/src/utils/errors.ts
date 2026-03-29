import { GraphQLError } from "graphql";

export function throwError(
  code: string = "BAD_REQUEST",
  meta?: Record<string, unknown>,
): never {
  throw new GraphQLError(code, {
    extensions: {
      code,
      meta,
    },
  });
}
