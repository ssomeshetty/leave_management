import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import axios from "axios"

type AuthUser = {
  accessToken?: string
  role?: string
} & Record<string, unknown> // covers AdapterUser | User union

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          const res = await axios.post("http://localhost:8000/api/auth/login/", {
            email: credentials?.email,
            password: credentials?.password,
          })

          const user = res.data

          if (user?.access) {
            return {
              id: String(user.user_id),
              email: user.email,
              role: user.role,
              accessToken: user.access,
            }
          }

          return null
        } catch (err: unknown) {
          if (axios.isAxiosError(err)) {
            console.error("Login failed:", err.response?.status, err.response?.data)
            throw new Error(err.response?.data?.detail || "Invalid credentials")
          }
          console.error("Login error:", err)
          return null
        }
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const authUser = user as unknown as AuthUser
        token.accessToken = authUser.accessToken
        token.role = authUser.role
      }
      return token
    },

    async session({ session, token }) {
      session.accessToken = token.accessToken as string
      session.role = token.role as string
      return session
    },
  },

  secret: process.env.NEXTAUTH_SECRET,
}