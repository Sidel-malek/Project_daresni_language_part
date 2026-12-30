import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import TutoringImage from "../images/TutoringIllustration.svg";

export default function IntroductionSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 py-12 flex flex-col md:flex-row justify-between items-center gap-12">
      <div className="max-w-lg text-center md:text-left">
        <h1 className="text-4xl md:text-5xl font-bold leading-tight">
          <span className="text-purple-added">Dévoilez votre potentiel</span> et améliorez votre
          langage avec nous.
        </h1>
        <p className="mt-6 text-gray-600">
          Apprenez à votre rythme avec notre plateforme en ligne.
        </p>
        <Button className="w-64 mt-8" asChild>
          <Link href="/register/student">Commencer maintenant</Link>
        </Button>
      </div>
      <Image alt="" src={TutoringImage} width={400} priority className="max-w-full h-auto" />
    </section>
  );
}
