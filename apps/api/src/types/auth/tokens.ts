import jwt from "jsonwebtoken";

export type AuthTokenPayload = {
  userId: string;
  email: string;
};

const accessSecret = process.env.JWT_ACCESS_SECRET;
const refreshSecret = process.env.JWT_REFRESH_SECRET;

if (!accessSecret) {
  throw new Error("JWT_ACCESS_SECRET is not defined");
}

if (!refreshSecret) {
  throw new Error("JWT_REFRESH_SECRET is not defined");
}

export function generateAccessToken(payload: AuthTokenPayload) {
  const expiresIn = process.env.ACCESS_TOKEN_EXPIRES_IN || "15m";
  return jwt.sign(
    payload,
    accessSecret as string,
    { expiresIn } as jwt.SignOptions,
  );
}

export function generateRefreshToken(payload: AuthTokenPayload) {
  const expiresIn = process.env.REFRESH_TOKEN_EXPIRES_IN || "7d";
  return jwt.sign(
    payload,
    refreshSecret as string,
    { expiresIn } as jwt.SignOptions,
  );
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, accessSecret as string) as AuthTokenPayload;
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, refreshSecret as string) as AuthTokenPayload;
}
