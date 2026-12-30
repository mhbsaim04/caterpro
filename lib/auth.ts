import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { betterAuth } from "better-auth"
import { jwt } from "better-auth/plugins"
import { ObjectId, type Document } from "mongodb"

import { database } from "@/lib/mongodb"

function requiredEnv(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(`${name} must be configured to use authentication`)
  }
  return value
}

export function getConfiguredAdminEmails(): string[] {
  return [process.env.ADMIN_EMAIL1, process.env.ADMIN_EMAIL2]
    .filter((value): value is string => Boolean(value && value.trim()))
    .map((value) => value.trim().toLowerCase())
}

export function isConfiguredAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false
  return getConfiguredAdminEmails().includes(email.trim().toLowerCase())
}

export { database }
export type AuthUserDocument = Document & { _id: string | ObjectId }
const googleClientId = process.env.GOOGLE_CLIENT_ID
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET
const trustedOrigin = new URL(requiredEnv("BETTER_AUTH_URL")).origin

export function isTrustedOrigin(request: Request): boolean {
  return request.headers.get("origin") === trustedOrigin
}

export function getUserMongoIds(id: string): (string | ObjectId)[] {
  return ObjectId.isValid(id) ? [id, new ObjectId(id)] : [id]
}

export const auth = betterAuth({
  appName: "CaterPro",
  baseURL: requiredEnv("BETTER_AUTH_URL"),
  secret: requiredEnv("BETTER_AUTH_SECRET"),
  database: mongodbAdapter(database),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  plugins: [
    jwt({
      jwt: {
        issuer: trustedOrigin,
        audience: trustedOrigin,
        expirationTime: "1h",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role ?? "customer",
          businessName: user.businessName ?? undefined,
          suspended: Boolean(user.suspended),
        }),
      },
    }),
  ],
  ...(googleClientId && googleClientSecret
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        },
      }
    : {}),
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const email = String(user.email || "").trim().toLowerCase()
          const isAdmin = isConfiguredAdminEmail(email)
          return {
            data: {
              ...user,
              role: isAdmin ? "admin" : "customer",
              ...(isAdmin ? { emailVerified: true } : {}),
            },
          }
        },
      },
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: false,
      },
      businessName: {
        type: "string",
        required: false,
        input: true,
      },
      managerApplicationStatus: {
        type: "string",
        required: false,
        defaultValue: "none",
        input: false,
      },
      suspended: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
      address: {
        type: "string",
        required: false,
        input: true,
      },
      businessDescription: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },
})
