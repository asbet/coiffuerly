import { GraphQLError } from "graphql";

export function throwError(
  message: string,
  code: string = "BAD_REQUEST"
): never {
  throw new GraphQLError(message, {
    extensions: { code },
  });
}