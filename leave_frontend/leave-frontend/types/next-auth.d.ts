import NextAuth, { DefaultSession, DefaultUser } from "next-auth";

// Augment the module to add custom properties to the session and user
declare module "next-auth" {
  interface Session extends DefaultSession {
    accessToken?: string;
    role?: string;
  }

  interface User extends DefaultUser {
    access?: string;
    role?: string;
  }
}

// also augment JWT if you're using it elsewhere
declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    role?: string;
  }
}
