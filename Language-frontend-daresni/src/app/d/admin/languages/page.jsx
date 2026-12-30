import Link from "next/link";
import { FaPlus } from "react-icons/fa";
import { getLevels } from "@/actions/client/language";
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
  const levels = await getLevels();

  return (
    <div>
      <div className="flex gap-3 flex-wrap items-center justify-between mb-8">
        <h1 className="font-bold text-xl">Liste des langues</h1>
        <Button className="gap-2" asChild>
          <Link href="/d/admin/languages/new">
            <FaPlus /> Ajouter
          </Link>
        </Button>
      </div>
      <hr />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Langue</TableHead>
            <TableHead>Niveau</TableHead>
            <TableHead>Sujet</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {levels?.map((item) => {
            const base = `/d/admin/languages/${item.idLang}`;
            const name = encodeURIComponent(item.name);
            return (
              <TableRow key={`${item.idLang}-${item.name}`}>
                <TableCell>{languageLabel(item.language)}</TableCell>
                <TableCell>{item.name}</TableCell>
                <TableCell>{subjectLabel(item.linguistic)}</TableCell>
                <TableCell className="text-right space-x-4 whitespace-nowrap">
                  <Button variant="link" className="px-0" asChild>
                    <Link href={`${base}/${name}/submissions`}>Soumissions</Link>
                  </Button>
                  <Button asChild>
                    <Link href={`${base}?levelName=${name}`}>Modifier</Link>
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      {!levels?.length && (
        <p className="text-center text-sm text-gray-500 mt-8">
          {levels
            ? "Aucune langue pour le moment. Cliquez sur « Ajouter » pour commencer."
            : "Impossible de charger les langues. Réessayez dans un instant."}
        </p>
      )}
    </div>
  );
}
