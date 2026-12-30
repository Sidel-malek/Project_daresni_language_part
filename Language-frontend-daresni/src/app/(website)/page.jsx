import Footer from "./_components/Footer";
import IntroductionSection from "./_components/introducingpage/page";
import NavBar from "./_components/NavBar";
import ServicesSection from "./_components/servicespage/page";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      <main className="flex-grow">
        <IntroductionSection />
        <ServicesSection />
      </main>
      <Footer />
    </div>
  );
}
