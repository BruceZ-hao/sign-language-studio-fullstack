import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Credentials from "next-auth/providers/credentials";
import Nodemailer from "next-auth/providers/nodemailer";
import { getPrismaClient } from "@/lib/db";

const prisma = getPrismaClient();

export const isEmailProviderConfigured = Boolean(
  process.env.SMTP_HOST &&
    process.env.SMTP_PORT &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASSWORD &&
    process.env.SMTP_FROM
);

export const authProviderId = isEmailProviderConfigured ? "nodemailer" : "credentials";

const shouldUseDemoSecretFallback =
  !process.env.AUTH_SECRET && !process.env.NEXTAUTH_SECRET && !process.env.DATABASE_URL && !isEmailProviderConfigured;
const authSecret =
  process.env.AUTH_SECRET ??
  process.env.NEXTAUTH_SECRET ??
  (shouldUseDemoSecretFallback ? "sign-language-studio-demo-secret" : undefined);

const providers = isEmailProviderConfigured
  ? [
      Nodemailer({
        server: {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT),
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASSWORD
          }
        },
        from: process.env.SMTP_FROM
      })
    ]
  : [
      Credentials({
        name: "Demo Access",
        credentials: {
          email: { label: "Email", type: "email", placeholder: "learner@example.com" }
        },
        authorize: async (credentials) => {
          const email = credentials?.email?.toString().trim();
          if (!email) {
            return null;
          }

          return {
            id: email,
            email,
            name: email.split("@")[0]
          };
        }
      })
    ];

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: prisma ? PrismaAdapter(prisma) : undefined,
  session: {
    strategy: prisma ? "database" : "jwt"
  },
  secret: authSecret,
  pages: {
    signIn: "/signin"
  },
  providers,
  trustHost: true,
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) {
        token.id = user.id;
      }

      return token;
    },
    async session({ session, user, token }) {
      if (session.user) {
        session.user.id = user?.id ?? token.id ?? token.sub ?? session.user.id;
      }

      return session;
    }
  }
});