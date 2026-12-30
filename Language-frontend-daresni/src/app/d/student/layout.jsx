import DashboardLayout from "@/components/dashboard/DashboardLayout";

// tout dépend de l'étudiant connecté : jamais de rendu statique
export const dynamic = "force-dynamic";

export default function StudentLayout({ children }) {
  return <DashboardLayout role="student">{children}</DashboardLayout>;
}
