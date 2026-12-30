import { headers } from "next/headers"
import { NextResponse } from "next/server"

import { auth, database } from "@/lib/auth"

const wishlistCollection = database.collection("wishlists")

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 })
  }

  const items = await wishlistCollection
    .find({ userId: session.user.id })
    .sort({ createdAt: -1 })
    .toArray()

  return NextResponse.json({
    wishlist: items.map((item) => ({
      packageId: String(item.packageId),
      createdAt: item.createdAt,
    })),
  })
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 })
  }

  const { packageId } = body as { packageId?: unknown }
  if (typeof packageId !== "string" || !packageId.trim()) {
    return NextResponse.json(
      { error: "A valid packageId is required." },
      { status: 400 }
    )
  }

  const normalizedPackageId = packageId.trim()

  const existing = await wishlistCollection.findOne({
    userId: session.user.id,
    packageId: normalizedPackageId,
  })
  if (existing) {
    return NextResponse.json(
      { error: "Package is already in your wishlist." },
      { status: 409 }
    )
  }

  await wishlistCollection.insertOne({
    userId: session.user.id,
    packageId: normalizedPackageId,
    createdAt: new Date().toISOString(),
  })

  return NextResponse.json(
    { message: "Added to wishlist.", packageId: normalizedPackageId },
    { status: 201 }
  )
}
