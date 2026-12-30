import Link from "next/link";
import { getLanguages } from "@/actions/client/language";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { languageLabel, subjectLabel } from "@/lib/languages";

export default async function Page() {
  const languages = await getLanguages();

  return (
    <div>
      <h1 className="font-bold text-xl mb-8">Liste des langues</h1>
      <hr />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Langue</TableHead>
            <TableHead>Sujet</TableHead>
            <TableHead>Niveau</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {languages?.map((item) => (
            <TableRow key={item.idLang}>
              <TableCell>{languageLabel(item.language)}</TableCell>
              <TableCell>{subjectLabel(item.linguistic)}</TableCell>
              <TableCell>{item.levelName}</TableCell>
              <TableCell className="text-right space-x-4 whitespace-nowrap">
                <Button variant="link" className="px-0" asChild>
                  <Link
                    href={{
                      pathname: `/d/student/languages/${item.idLang}`,
                      query: { language: item.language, level: item.levelName },
                    }}
                  >
                    Passer l&apos;examen
                  </Link>
                </Button>
                <Button asChild>
                  <Link href={`/languages/${item.idLang}/${item.currentStep}`}>Apprendre</Link>
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {!languages?.length && (
        <p className="text-center text-sm text-gray-500 mt-8">
          {languages
            ? "Aucune langue n'est disponible pour le moment."
            : "Impossible de charger les langues. Réessayez dans un instant."}
        </p>
      )}
    </div>
  );
}
