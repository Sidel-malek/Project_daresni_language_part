import Link from "next/link";
import { getLanguages } from "@/actions/client/language";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { languageLabel, subjectLabel } from "@/lib/languages";

export default async function Page() {
  const languages = await getLanguages();

  return (
    <div className="space-y-8">
      <h1 className="font-bold text-xl">Mes cours</h1>
      {!languages && (
        <p role="alert">Impossible de charger les cours. Réessayez dans un instant.</p>
      )}
      {languages?.length === 0 && <p>Aucun cours n&apos;est disponible pour le moment.</p>}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {languages?.map((item) => (
          <Card key={item.idLang}>
            <CardContent className="pt-6 space-y-4">
              <div>
                <p className="font-bold text-lg">{languageLabel(item.language)}</p>
                <p className="text-sm text-gray-500">
                  {subjectLabel(item.linguistic)} · Niveau {item.levelName} · Étape{" "}
                  {item.currentStep + 1}
                </p>
              </div>
              <Button asChild>
                <Link href={`/languages/${item.idLang}/${item.currentStep}`}>
                  {item.currentStep > 0 ? "Continuer" : "Apprendre"}
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
