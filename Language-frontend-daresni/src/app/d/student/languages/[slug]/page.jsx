import Link from "next/link";
import { getExam } from "@/actions/client/language";
import { Button } from "@/components/ui/button";
import { languageLabel } from "@/lib/languages";
import SolutionForm from "./SolutionForm";

export default async function Page({ params, searchParams }) {
  const exam = await getExam(params.slug);
  const { language, level } = searchParams;

  return (
    <>
      <h1 className="font-bold text-xl">
        Examen{language && ` - ${languageLabel(language)}`}
        {level && ` - Niveau ${level}`}
      </h1>
      {exam.success ? (
        <div className="grid lg:grid-cols-2 gap-12 mt-8">
          <div className="space-y-3">
            <iframe src={exam.url} title="Sujet de l'examen" className="w-full h-[70vh] border" />
            <Button variant="outline" asChild>
              <a href={exam.url} target="_blank" rel="noopener noreferrer">
                Ouvrir dans un onglet
              </a>
            </Button>
          </div>
          <SolutionForm idLang={params.slug} />
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          <p role="alert">{exam.message}</p>
          <Button asChild>
            <Link href={`/languages/${params.slug}`}>Aller au cours</Link>
          </Button>
        </div>
      )}
    </>
  );
}
