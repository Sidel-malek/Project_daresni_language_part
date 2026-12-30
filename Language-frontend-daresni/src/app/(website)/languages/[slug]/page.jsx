import { redirect } from "next/navigation";

export default function Page({ params }) {
  redirect(`/languages/${params.slug}/0`);
}
