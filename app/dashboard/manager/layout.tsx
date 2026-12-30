import { requireUserRole } from "@/lib/require-user-role"

export default async function ManagerDashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await requireUserRole("manager")
  return children
}
