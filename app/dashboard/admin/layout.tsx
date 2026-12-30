import { requireUserRole } from "@/lib/require-user-role"

export default async function AdminDashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await requireUserRole("admin")
  return children
}
