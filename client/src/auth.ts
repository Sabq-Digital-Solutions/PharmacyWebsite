import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { signInSchema } from "@/lib/validators";
import { isStaffRole } from "@/lib/admin-access";
import { SEED_DEMO_USER } from "@/data/seed";
import { MOCK_STAFF_ACCOUNTS, MOCK_STAFF_PASSWORD } from "@/data/staff-seed";
import type { SessionRole } from "@/types/admin";

declare module "next-auth" {
  interface User {
    role?: SessionRole;
  }
  interface Session {
    user: { id: string; role: SessionRole } & DefaultSession["user"];
  }
}

const DEV_ONLY_SECRET = "dev-only-alomran-pharmacy-secret-change-in-prod";

// Fails closed: with no secret in production NextAuth rejects every request (MissingSecret),
// so no session can be created or read and the dashboard stays locked.
const authSecret =
  process.env.AUTH_SECRET ||
  (process.env.NODE_ENV === "production" ? undefined : DEV_ONLY_SECRET);

/**
 * NextAuth v5 configuration (Frontend mock phase).
 * Staff emails need the mock staff password; any other valid email/phone with an
 * 8+ character password signs in as a customer, except through the staff portal.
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
        portal: { type: "hidden" },
      },
      async authorize(credentials) {
        const parsed = signInSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const identifier = parsed.data.email.toLowerCase();
        const staff = MOCK_STAFF_ACCOUNTS.find((account) => account.email === identifier);
        if (staff) {
          return parsed.data.password === MOCK_STAFF_PASSWORD ? { ...staff } : null;
        }
        if (credentials.portal === "staff") {
          return null;
        }

        const isDemo =
          identifier === SEED_DEMO_USER.email.toLowerCase() ||
          parsed.data.email === SEED_DEMO_USER.phone;
        return {
          id: SEED_DEMO_USER.id,
          name: SEED_DEMO_USER.name,
          email: isDemo ? SEED_DEMO_USER.email : parsed.data.email,
          role: "customer",
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = String(token.id);
      }
      if (session.user) {
        session.user.role = isStaffRole(token.role) ? token.role : "customer";
      }
      return session;
    },
  },
  secret: authSecret,
  trustHost: true,
});
