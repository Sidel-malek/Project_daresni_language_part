import { getLevel } from "@/actions/client/language";
import LevelForm from "../_components/LevelForm";

export default async function Page({ params, searchParams }) {
  const level = searchParams.levelName && (await getLevel(params.slug, searchParams.levelName));
  if (!level) return <p role="alert">Ce niveau est introuvable.</p>;

  return <LevelForm idLang={params.slug} level={level} />;
}
