import bcrypt from "bcryptjs";
import { throwError } from "../utils/errors.js";
import type { PrismaClient } from "@prisma/client";
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from "../types/auth/tokens.js";
import { hashRefreshToken, compareRefreshToken } from "../types/auth/refreshToken.js";

import { Role } from "@repo/types";

export class AuthService {
  constructor(private prisma: PrismaClient) {}
  async signup(
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    role?: Role,
  ) {
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throwError("USER_EXISTS");

    const hashed = await bcrypt.hash(password, 10);

    const user = await this.prisma.user.create({
      data: {
        email,
        password: hashed,
        firstName,
        lastName,
        ...(role ? { role } : {}),
      },
    });

    return this.generateAuthPayload(user);
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throwError("INVALID_CREDENTIALS");
    }

    const isValid = await bcrypt.compare(password, user.password);

    if (!isValid) {
      throwError("INVALID_CREDENTIALS");
    }

    return this.generateAuthPayload(user);
  }

  async logout(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    });
    return true;
  }

  async refreshTokens(token: string) {
    try {
      const payload = verifyRefreshToken(token);
      const user = await this.prisma.user.findUnique({
        where: { id: payload.userId },
      });

      if (!user || !user.refreshToken) {
        throwError("UNAUTHORIZED");
      }

      const isValid = await compareRefreshToken(token, user.refreshToken);
      if (!isValid) {
        throwError("UNAUTHORIZED");
      }

      return this.generateAuthPayload(user);
    } catch (e) {
      throwError("UNAUTHORIZED");
    }
  }

  private formatUser(user: any) {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }

  private async generateAuthPayload(user: any) {
    const payload = { userId: user.id, email: user.email };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    const hashedRefreshToken = await hashRefreshToken(refreshToken);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: hashedRefreshToken },
    });

    return {
      user: this.formatUser(user),
      accessToken,
      refreshToken,
    };
  }
}
