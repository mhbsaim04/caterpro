import { headers } from "next/headers"
import { NextResponse } from "next/server"

import {
  auth,
  database,
  getUserMongoIds,
  isTrustedOrigin,
  type AuthUserDocument,
} from "@/lib/auth"

export async function PATCH(
  request: Request,
  context: { params: Promise<{ userId: string }> }
) {
  if (!isTrustedOrigin(request)) {
    return NextResponse.json({ error: "Untrusted request origin." }, { status: 403 })
  }

  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 })
  }
  if (session.user.role !== "admin") {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "A valid JSON body is required." }, { status: 400 })
  }
  if (
    !body ||
    typeof body !== "object" ||
    !("decision" in body) ||
    (body.decision !== "approve" && body.decision !== "reject")
  ) {
    return NextResponse.json(
      { error: "Decision must be approve or reject." },
      { status: 400 }
    )
  }

  const { userId } = await context.params
  const approve = body.decision === "approve"
  const result = await database.collection<AuthUserDocument>("user").updateOne(
    {
      _id: { $in: getUserMongoIds(userId) },
      role: "customer",
      managerApplicationStatus: "pending",
    },
    {
      $set: {
        role: approve ? "manager" : "customer",
        managerApplicationStatus: approve ? "approved" : "rejected",
      },
    }
  )

  if (result.matchedCount === 0) {
    return NextResponse.json(
      { error: "Pending manager application not found." },
      { status: 404 }
    )
  }

  return NextResponse.json({
    message: approve
      ? "The application was approved and manager access is now active."
      : "The application was rejected.",
  })
}
