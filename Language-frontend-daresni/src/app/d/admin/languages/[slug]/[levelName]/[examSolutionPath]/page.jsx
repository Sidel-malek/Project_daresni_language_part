import { Button } from "@/components/ui/button";
import { languageLabel } from "@/lib/languages";

export default function Page({ params, searchParams }) {
  const displayUrl = `/api/files/display/${params.examSolutionPath}`;

  return (
    <div className="space-y-5">
      <h1 className="font-bold text-xl">
        Solution{searchParams.language && ` - ${languageLabel(searchParams.language)}`} - Niveau{" "}
        {decodeURIComponent(params.levelName)}
      </h1>
      <iframe src={displayUrl} title="Solution de l'étudiant" className="w-full h-[70vh] border" />
      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <a href={`/api/files/download/${params.examSolutionPath}`} download>
            Télécharger
          </a>
        </Button>
        <Button variant="outline" asChild>
          <a href={displayUrl} target="_blank" rel="noopener noreferrer">
            Ouvrir dans un onglet
          </a>
        </Button>
      </div>
    </div>
  );
}
