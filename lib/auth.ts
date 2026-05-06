import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import type { NextAuthConfig, Session, User } from "next-auth";
import type { JWT } from "next-auth/jwt";

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

interface ExtendedJWT extends JWT {
  isAdmin?: boolean;
}

interface ExtendedSession extends Session {
  user: Session["user"] & {
    isAdmin?: boolean;
  };
}

export const authConfig: NextAuthConfig = {
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
  },
  callbacks: {
    async signIn() {
      return true;
    },
    async redirect({ url, baseUrl }: { url: string; baseUrl: string }) {
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      if (new URL(url).origin === baseUrl) return url;
      return `${baseUrl}/account`;
    },
    async jwt({ token, user }: { token: JWT; user?: User }) {
      // On initial sign-in `user` is set; on subsequent calls only `token` is.
      // Re-evaluate isAdmin from the current ADMIN_EMAILS list on every call so
      // removing an email from the env immediately revokes admin without
      // waiting for the token to expire.
      const email = user?.email ?? (token.email as string | undefined);
      (token as ExtendedJWT).isAdmin = isAdminEmail(email);
      return token;
    },
    async session({ session, token }: { session: Session; token: JWT }) {
      if (session.user) {
        (session as ExtendedSession).user.isAdmin = (token as ExtendedJWT).isAdmin;
      }
      return session;
    },
  },
  session: {
    strategy: "jwt",
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);

declare module "next-auth" {
  interface Session {
    user: {
      id?: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      isAdmin?: boolean;
    };
  }
}
