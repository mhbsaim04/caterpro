import { headers } from "next/headers"
import { NextResponse } from "next/server"

import { auth, database } from "@/lib/auth"

const wishlistCollection = database.collection("wishlists")

export async function DELETE(
  request: Request,
  context: { params: Promise<{ packageId: string }> }
) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 })
  }

  const { packageId } = await context.params

  await wishlistCollection.deleteOne({
    userId: session.user.id,
    packageId,
  })

  return NextResponse.json({ message: "Removed from wishlist.", packageId })
}
