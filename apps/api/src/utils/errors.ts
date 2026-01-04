import { GraphQLError } from "graphql";

export function throwError(message: string, code: string = "BAD_REQUEST") {
  throw new GraphQLError(message, {
    extensions: { code },
  });
}
