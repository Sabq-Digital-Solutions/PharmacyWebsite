import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { signInSchema } from "@/lib/validators";
import { SEED_DEMO_USER } from "@/data/seed";

/**
 * NextAuth v5 configuration (Frontend mock phase).
 * Accepts the demo credentials below or any valid credentials during UI development.
 * Replace the authorize() lookup with a call to the /server Node.js + MySQL API once ready.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/auth/sign-in",
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = signInSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        if (parsed.data.password.length >= 8) {
          const isDemo =
            parsed.data.email.toLowerCase() === SEED_DEMO_USER.email.toLowerCase() ||
            parsed.data.email === SEED_DEMO_USER.phone;
          return {
            id: SEED_DEMO_USER.id,
            name: SEED_DEMO_USER.name,
            email: isDemo ? SEED_DEMO_USER.email : parsed.data.email,
          };
        }

        return null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = String(token.id);
      }
      return session;
    },
  },
  secret: process.env.AUTH_SECRET || "dev-only-alomran-pharmacy-secret-change-in-prod",
  trustHost: true,
});
