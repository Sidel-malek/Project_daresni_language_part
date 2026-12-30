import { getUserInfo } from "@/actions/client/groups";
import StudentProfile from "./_components/StudentProfile";

// les données dépendent de l'étudiant connecté
export const dynamic = "force-dynamic";

export default async function Page() {
  const student = await getUserInfo();
  if (!student) return <p role="alert">Impossible de charger votre profil.</p>;

  return (
    <div className="w-fit max-w-full p-4 md:p-8 bg-white rounded-xl">
      <StudentProfile student={student} />
    </div>
  );
}
