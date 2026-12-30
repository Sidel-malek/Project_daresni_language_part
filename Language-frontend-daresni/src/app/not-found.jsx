import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="container py-24 text-center space-y-6">
      <h1 className="text-2xl font-bold">Cette page n&apos;existe pas</h1>
      <Button asChild>
        <Link href="/">Retour à l&apos;accueil</Link>
      </Button>
    </main>
  );
}
