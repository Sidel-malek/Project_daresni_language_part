import { redirect } from "next/navigation";
import { GetUserType } from "@/actions/client/auth";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

// le rôle dépend de la session : jamais de rendu statique
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }) {
  if ((await GetUserType()) !== "admin") redirect("/signin");

  return <DashboardLayout role="admin">{children}</DashboardLayout>;
}
