import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Inscription } from "@/actions/client/language";
import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import Buttons from "../../_components/Buttons";
import MarkdownContent from "../../_components/MarkdownContent";
import Sidebar from "../../_components/Sidebar";

export default async function Page({ params }) {
  const { slug } = params;
  if (!(await auth()))
    redirect(`/signin?callbackUrl=${encodeURIComponent(`/languages/${slug}/${params.step}`)}`);

  const steps = (await Inscription(slug))?.steps;
  if (!steps?.length)
    return (
      <main className="container py-16 space-y-4">
        <p role="alert">Impossible de charger ce cours. Réessayez dans un instant.</p>
        <Button asChild>
          <Link href="/d/student/languages">Retour aux langues</Link>
        </Button>
      </main>
    );

  const step = Number(params.step);
  if (!steps[step]) notFound();

  return (
    <main className="flex flex-col md:flex-row">
      <Sidebar
        items={steps.map(({ title }, index) => ({ title, href: `/languages/${slug}/${index}` }))}
        active={step}
      />
      <div className="flex-grow min-w-0 md:h-screen md:overflow-y-auto bg-[#e4d9ff26]">
        <div className="p-4 md:p-8 container">
          <MarkdownContent step={steps[step]} />
          <Buttons slug={slug} step={step} length={steps.length} />
        </div>
      </div>
    </main>
  );
}
