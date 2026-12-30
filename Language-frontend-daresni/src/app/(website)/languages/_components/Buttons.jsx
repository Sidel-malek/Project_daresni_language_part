import Link from "next/link";
import { redirect } from "next/navigation";
import { upgradeStep } from "@/actions/client/language";
import { Button } from "@/components/ui/button";

export default function Buttons({ slug, step, length }) {
  async function next() {
    "use server";
    await upgradeStep(slug, step);
    redirect(`/languages/${slug}/${step + 1}`);
  }

  return (
    <div className="flex gap-3 justify-end mt-8">
      {step > 0 && (
        <Button variant="outline" asChild>
          <Link href={`/languages/${slug}/${step - 1}`}>Précédent</Link>
        </Button>
      )}
      {step < length - 1 ? (
        <form action={next}>
          <Button>Suivant</Button>
        </form>
      ) : (
        <Button asChild>
          <Link href={`/d/student/languages/${slug}`}>Passer l&apos;examen</Link>
        </Button>
      )}
    </div>
  );
}
