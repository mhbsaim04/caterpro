import { headers } from "next/headers"
import { NextResponse } from "next/server"

import {
  auth,
  database,
  getUserMongoIds,
  isTrustedOrigin,
  type AuthUserDocument,
} from "@/lib/auth"

const userCollection = database.collection<AuthUserDocument>("user")

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 })
  }
  if (session.user.role !== "admin") {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 })
  }

  const applications = await userCollection
    .find(
      { role: "customer", managerApplicationStatus: "pending" },
      { projection: { name: 1, email: 1, businessName: 1, createdAt: 1 } }
    )
    .sort({ createdAt: -1 })
    .toArray()

  return NextResponse.json({
    applications: applications.map((application) => ({
      id: String(application._id),
      name: application.name,
      email: application.email,
      businessName: application.businessName,
      createdAt: application.createdAt,
    })),
  })
}

export async function POST(request: Request) {
  if (!isTrustedOrigin(request)) {
    return NextResponse.json({ error: "Untrusted request origin." }, { status: 403 })
  }

  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 })
  }
  if (session.user.role !== "customer") {
    return NextResponse.json(
      { error: "Only customer accounts can apply to become a manager." },
      { status: 403 }
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "A valid JSON body is required." }, { status: 400 })
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid application details." }, { status: 400 })
  }
  const { businessName, city } = body as {
    businessName?: unknown
    city?: unknown
  }
  if (
    typeof businessName !== "string" ||
    businessName.trim().length < 2 ||
    businessName.trim().length > 120 ||
    (city !== undefined &&
      (typeof city !== "string" || city.trim().length > 100))
  ) {
    return NextResponse.json(
      { error: "Enter a business name and a valid city." },
      { status: 400 }
    )
  }

  const result = await userCollection.updateOne(
    {
      _id: { $in: getUserMongoIds(session.user.id) },
      role: "customer",
      managerApplicationStatus: { $ne: "pending" },
    },
    {
      $set: {
        businessName: businessName.trim(),
        ...(typeof city === "string" && city.trim()
          ? { businessCity: city.trim() }
          : {}),
        managerApplicationStatus: "pending",
      },
    }
  )

  if (result.matchedCount === 0) {
    return NextResponse.json(
      { error: "Your account cannot submit another pending manager application." },
      { status: 409 }
    )
  }

  return NextResponse.json(
    { message: "Your manager application was sent to an administrator for review." },
    { status: 201 }
  )
}
