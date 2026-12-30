import { Button } from "@/components/ui/button";
import { verifyEmail } from "@/actions/server/auth";
import Link from "next/link";
import Footer from "../../_components/Footer";

export default async function Page({ params }) {
  let error = await verifyEmail(params.token);
  return (
    <>
      <main className="container py-16 space-y-4">
        <h1>L&apos;activation du compte a échoué</h1>
        <p>
          <strong>Erreur :</strong> {error}
        </p>
        <Button asChild>
          <Link href="/signin">Se connecter</Link>
        </Button>
      </main>
      <Footer />
    </>
  );
}
