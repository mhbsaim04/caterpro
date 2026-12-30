import { requireUserRole } from "@/lib/require-user-role"

export default async function CustomerDashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await requireUserRole("customer")
  return children
}
