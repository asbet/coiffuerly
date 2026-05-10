import bcrypt from "bcryptjs";

export async function hashRefreshToken(token: string) {
  return bcrypt.hash(token, 10);
}

export async function compareRefreshToken(token: string, hash: string) {
  return bcrypt.compare(token, hash);
}
