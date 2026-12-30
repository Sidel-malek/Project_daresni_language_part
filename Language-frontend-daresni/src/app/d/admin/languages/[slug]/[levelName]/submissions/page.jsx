import Link from "next/link";
import { FaLink } from "react-icons/fa";
import { getSubmissions } from "@/actions/client/language";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { languageLabel, subjectLabel } from "@/lib/languages";
import ReviewButtons from "./ReviewButtons";

export default async function Page({ params }) {
  const levelName = decodeURIComponent(params.levelName);
  const submissions = await getSubmissions(params.slug, levelName);

  return (
    <div>
      <h1 className="font-bold text-xl mb-8">Soumissions du niveau {levelName}</h1>
      <hr />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Étudiant</TableHead>
            <TableHead>Langue</TableHead>
            <TableHead>Sujet</TableHead>
            <TableHead>Document</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {submissions?.map((item) => (
            <TableRow key={item.idStudent}>
              <TableCell>
                <p className="font-medium">
                  {item.name} {item.familyname}
                </p>
                <p className="text-xs text-gray-500">{item.email}</p>
              </TableCell>
              <TableCell>{languageLabel(item.language)}</TableCell>
              <TableCell>{subjectLabel(item.linguistic)}</TableCell>
              <TableCell>
                <Link
                  href={{
                    pathname: `/d/admin/languages/${params.slug}/${params.levelName}/${encodeURIComponent(item.examnSolutionPath)}`,
                    query: { language: item.language },
                  }}
                  className="flex gap-2 text-primary items-center"
                >
                  <FaLink /> Lire le document
                </Link>
              </TableCell>
              <TableCell className="text-right">
                <ReviewButtons idLang={params.slug} idStudent={item.idStudent} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {!submissions?.length && (
        <p className="text-center text-sm text-gray-500 mt-8">
          {submissions
            ? "Aucune soumission à corriger."
            : "Impossible de charger les soumissions. Réessayez dans un instant."}
        </p>
      )}
    </div>
  );
}
