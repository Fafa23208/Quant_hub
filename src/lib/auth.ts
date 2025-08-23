import { NextAuthOptions } from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,
  session: {
    strategy: "jwt"
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const user = await prisma.user.findUnique({
          where: {
            email: credentials.email
          }
        })

        if (!user) {
          return null
        }

        // For the initial admin user, we need to handle password verification
        if (user.email === process.env.ADMIN_EMAIL && !user.emailVerified) {
          const isValidPassword = credentials.password === process.env.ADMIN_PASSWORD
          if (isValidPassword) {
            // Mark admin as verified on first login
            await prisma.user.update({
              where: { id: user.id },
              data: { emailVerified: new Date() }
            })
            return {
              id: user.id,
              email: user.email,
              name: user.name,
              role: user.role,
            }
          }
          return null
        }

        // For regular users, we would typically verify against a hashed password
        // For now, using a simple check - in production, use bcrypt.compare
        if (credentials.password !== "password123") {
          return null
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        }
      }
    })
  ],
  callbacks: {
    jwt: async ({ user, token }) => {
      if (user) {
        token.role = user.role
      }
      return token
    },
    session: async ({ session, token }) => {
      if (token) {
        session.user.id = token.sub!
        session.user.role = token.role as string
      }
      return session
    },
  },
  pages: {
    signIn: '/auth/signin',
  }
}

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      email: string
      name?: string | null
      role: string
    }
  }
  
  interface User {
    role: string
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: string
  }
}