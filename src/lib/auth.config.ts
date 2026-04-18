import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth;
      const pathname = nextUrl.pathname;

      const publicPrefixes = ["/login", "/signup", "/verify-email", "/forgot-password", "/reset-password", "/waitlist", "/products", "/buy"];
      const isPublicRoute = pathname === "/" || publicPrefixes.some((route) => pathname.startsWith(route));

      if (isPublicRoute) {
        if (isLoggedIn && pathname !== "/" && !pathname.startsWith("/reset-password") && !pathname.startsWith("/verify-email") && !pathname.startsWith("/waitlist") && !pathname.startsWith("/products") && !pathname.startsWith("/buy")) {
          return Response.redirect(new URL("/dashboard", nextUrl));
        }
        return true;
      }

      if (!isLoggedIn) {
        return Response.redirect(new URL("/login", nextUrl));
      }

      return true;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id as string;
        token.role = (user as { role: string }).role;
        token.firstName = (user as { firstName: string }).firstName;
        token.lastName = (user as { lastName: string }).lastName;
        token.profilePictureUrl = (user as { profilePictureUrl: string | null }).profilePictureUrl;
        token.sessionVersion = (user as { sessionVersion: number }).sessionVersion;
      }

      if (trigger === "update" && session) {
        if (session.email) token.email = session.email;
        if (session.firstName) token.firstName = session.firstName;
        if (session.lastName) token.lastName = session.lastName;
        if (session.profilePictureUrl !== undefined) token.profilePictureUrl = session.profilePictureUrl;
        if (session.sessionVersion !== undefined && session.sessionVersion !== token.sessionVersion) {
          if (session.role) token.role = session.role;
          token.sessionVersion = session.sessionVersion;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.firstName = token.firstName as string;
        session.user.lastName = token.lastName as string;
        session.user.profilePictureUrl = token.profilePictureUrl as string | null;
        session.user.sessionVersion = token.sessionVersion as number;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  trustHost: true,
} satisfies NextAuthConfig;
