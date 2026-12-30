import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NavBar() {
  return (
    <header className="py-3 border-b bg-white">
      <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
        <Link href="/">
          <Image src="/daresni.png" width={44} height={44} alt="Daresni" />
        </Link>
        <nav className="flex gap-2">
          <Button variant="ghost" className="rounded-full" asChild>
            <Link href="/register/student">S&apos;inscrire</Link>
          </Button>
          <Button variant="outline" className="rounded-full border-primary" asChild>
            <Link href="/signin">Se connecter</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
