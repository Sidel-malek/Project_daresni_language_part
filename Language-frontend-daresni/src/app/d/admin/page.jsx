import Link from "next/link";
import { getLevels } from "@/actions/client/language";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default async function Page() {
  const levels = await getLevels();
  const stats = [
    ["Langues", new Set(levels?.map((l) => l.language)).size],
    ["Cours (langue et sujet)", new Set(levels?.map((l) => l.idLang)).size],
    ["Niveaux", levels?.length],
  ];

  return (
    <div className="space-y-8">
      <h1 className="font-bold text-xl">Tableau de bord</h1>
      {levels ? (
        <div className="grid sm:grid-cols-3 gap-4">
          {stats.map(([label, value]) => (
            <Card key={label}>
              <CardContent className="pt-6">
                <p className="text-3xl font-bold text-primary">{value}</p>
                <p className="text-sm text-gray-500">{label}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <p role="alert">Impossible de charger les données. Réessayez dans un instant.</p>
      )}
      <Button asChild>
        <Link href="/d/admin/languages">Gérer les langues</Link>
      </Button>
    </div>
  );
}
