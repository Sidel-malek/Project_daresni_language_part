import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Sidebar({ items, active }) {
  return (
    <aside className="p-5 md:py-8 md:w-[250px] shrink-0 md:h-screen md:overflow-y-auto border-b md:border-b-0 md:border-r">
      <Button variant="link" className="px-0 mb-4" asChild>
        <Link href="/d/student/languages">← Mes langues</Link>
      </Button>
      <nav className="grid gap-3">
        {items.map((item, index) => (
          <Button
            key={item.href}
            variant={index === active ? "default" : "ghost"}
            className="w-full justify-start h-auto whitespace-normal text-left"
            asChild
          >
            <Link href={item.href} aria-current={index === active ? "page" : undefined}>
              {item.title}
            </Link>
          </Button>
        ))}
      </nav>
    </aside>
  );
}
