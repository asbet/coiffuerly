import type { NextConfig } from "next";

const PREPROD_API_URL =
  "https://coiffuerly-backend-pre-main.onrender.com/graphql";
const PROD_API_URL = "https://coiffuerly-backend.onrender.com/graphql";

/**
 * Same branch strategy as the Flutter app (main_preprod / main_prod):
 * - `pre-main` branch -> pre-production backend
 * - `main` branch      -> production backend
 *
 * `NEXT_PUBLIC_APP_ENV` ("preprod" | "prod") can be set explicitly to force an
 * environment. Locally (no branch metadata) we fall back to NEXT_PUBLIC_API_URL
 * from `.env`, then to the pre-production backend.
 */
function resolveApiUrl(): string {
  const explicitEnv = (process.env.NEXT_PUBLIC_APP_ENV || "").toLowerCase();
  const branch =
    process.env.RENDER_GIT_BRANCH ||
    process.env.VERCEL_GIT_COMMIT_REF ||
    process.env.GITHUB_REF_NAME ||
    "";

  const resolvedEnv =
    explicitEnv ||
    (branch === "main"
      ? "prod"
      : branch === "pre-main"
        ? "preprod"
        : "");

  if (resolvedEnv === "prod") return PROD_API_URL;
  if (resolvedEnv === "preprod") return PREPROD_API_URL;

  return process.env.NEXT_PUBLIC_API_URL || PREPROD_API_URL;
}

/** @type {import('next').NextConfig} */
const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_API_URL: resolveApiUrl(),
  },
  experimental: {},
  reactStrictMode: true,
};

export default nextConfig;
