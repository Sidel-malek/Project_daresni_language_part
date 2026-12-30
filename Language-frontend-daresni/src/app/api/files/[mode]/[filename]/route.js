import { auth } from "@/auth";

const FILES_URL = "http://localhost:7777/arabeLanguage/file";

// Types affichables sans risque sur notre domaine ; le reste (HTML, SVG...) est téléchargé,
// sinon un fichier déposé par un étudiant pourrait exécuter du code dans la session de l'admin.
const INLINE_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "text/plain",
];

// Relais : un iframe ou un lien ne peut pas envoyer le jeton, on l'ajoute ici côté serveur.
export async function GET(_request, { params }) {
  const session = await auth();
  if (!session?.accessToken) return new Response("Unauthorized", { status: 401 });
  if (params.mode !== "display" && params.mode !== "download")
    return new Response("Not found", { status: 404 });

  const res = await fetch(
    `${FILES_URL}/${params.mode}/${encodeURIComponent(params.filename)}`,
    { headers: { Authorization: session.accessToken }, cache: "no-store" }
  );
  if (!res.ok) return new Response("File unavailable", { status: res.status });

  const type = res.headers.get("content-type") ?? "application/octet-stream";
  const inline =
    params.mode === "display" && INLINE_TYPES.includes(type.split(";")[0].trim());
  const name = encodeURIComponent(params.filename);

  return new Response(res.body, {
    headers: {
      "Content-Type": type,
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${name}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
