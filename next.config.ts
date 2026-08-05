import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    DATABASE_URL: process.env.DATABASE_URL || "postgresql://postgres.hhiebocggswckheutnfz:B-est%402567%26@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres",
    AUTH_SECRET: process.env.AUTH_SECRET || "dithub-crm-secret-key-2026-super-secure",
    NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET || "dithub-crm-secret-key-2026-super-secure",
    GROQ_API_KEY: process.env.GROQ_API_KEY || "",
  },
};

export default nextConfig;
