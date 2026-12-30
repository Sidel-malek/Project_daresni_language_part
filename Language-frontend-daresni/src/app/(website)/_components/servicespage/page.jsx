import { ArrowRight, Laptop, Repeat, School } from "lucide-react";

const STEPS = [
  { icon: Laptop, text: "Choisissez une langue" },
  { icon: School, text: "Commencez à apprendre" },
  { icon: Repeat, text: "Progressez niveau par niveau" },
];

export default function ServicesSection() {
  return (
    <ol className="max-w-5xl mx-auto px-4 py-12 flex flex-col md:flex-row justify-between items-center gap-8">
      {STEPS.map(({ icon: Icon, text }, index) => (
        <li key={text} className="contents">
          {index > 0 && (
            <ArrowRight aria-hidden className="text-purple-added rotate-90 md:rotate-0" />
          )}
          <div className="text-center">
            <Icon aria-hidden className="h-12 w-12 mb-2 mx-auto" />
            {text}
          </div>
        </li>
      ))}
    </ol>
  );
}
