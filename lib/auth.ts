import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db/prisma";
import { loginSchema } from "@/lib/types/auth";

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
      allowDangerousEmailAccountLinking: true,
    }),
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;

        const user = await prisma.user.findUnique({
          where: { email, deletedAt: null },
        });

        if (!user || !user.passwordHash) return null;

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
      }

      // Auto-create UserProfile for new Google OAuth users
      if (account?.provider === "google" && user?.id) {
        try {
          const profile = await prisma.userProfile.findUnique({
            where: { userId: user.id },
          });
          if (!profile) {
            await prisma.userProfile.create({
              data: { userId: user.id, onboardingStep: 0, onboardingComplete: false },
            });
          }
        } catch (e) {
          console.error("[auth] Failed to create UserProfile for Google user:", e);
        }
      }

      // On subsequent requests, check if sessions were invalidated
      if (!user && token.id) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.id as string },
          select: { tokenInvalidatedAt: true, deletedAt: true },
        });

        // Token references a user that no longer exists (or was soft-deleted):
        // without this check the JWT still authenticates and every DB lookup
        // downstream fails instead of the user being logged out
        if (!dbUser || dbUser.deletedAt) {
          throw new Error("Session invalidated");
        }

        if (
          dbUser.tokenInvalidatedAt &&
          typeof token.iat === "number" &&
          dbUser.tokenInvalidatedAt.getTime() / 1000 > token.iat
        ) {
          // Token was issued before invalidation — reject
          throw new Error("Session invalidated");
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
});
