"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaUser } from "react-icons/fa";
import { HiMenu } from "react-icons/hi";
import { IoLanguage } from "react-icons/io5";
import { MdLogout, MdWindow } from "react-icons/md";
import { handleLogout } from "@/actions/server/auth";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const MENUS = {
  admin: [
    { label: "Tableau de bord", icon: MdWindow, href: "/d/admin" },
    { label: "Langues", icon: IoLanguage, href: "/d/admin/languages" },
  ],
  student: [
    { label: "Tableau de bord", icon: MdWindow, href: "/d/student" },
    { label: "Mon profil", icon: FaUser, href: "/d/student/profil" },
    { label: "Langues", icon: IoLanguage, href: "/d/student/languages" },
  ],
};

export function Sidebar({ role }) {
  return (
    <aside className="hidden lg:flex px-5 h-screen border-r py-16 flex-col justify-between">
      <Menu role={role} />
    </aside>
  );
}

export function MobileSidebar({ role }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Ouvrir le menu">
          <HiMenu size={22} />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="flex flex-col justify-between py-16">
        <Menu role={role} Wrapper={SheetClose} />
      </SheetContent>
    </Sheet>
  );
}

// Wrapper : ferme le panneau mobile quand on choisit une page
function Menu({ role, Wrapper }) {
  const pathname = usePathname();
  return (
    <>
      <div className="space-y-12">
        <Image src="/daresni.png" width={50} height={50} alt="Daresni" className="mx-auto" />
        <nav className="grid gap-3">
          {MENUS[role].map(({ label, icon: Icon, href }) => {
            const active =
              href === `/d/${role}` ? pathname === href : pathname.startsWith(href);
            const link = (
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className="flex gap-3 items-center"
              >
                <Icon size={19} /> {label}
              </Link>
            );
            return (
              <Button
                key={href}
                variant={active ? "default" : "ghost"}
                className="justify-start w-full"
                asChild
              >
                {Wrapper ? <Wrapper asChild>{link}</Wrapper> : link}
              </Button>
            );
          })}
        </nav>
      </div>
      <form action={handleLogout}>
        <Button variant="ghost" className="w-full gap-3 text-red-500">
          <MdLogout size={19} /> Se déconnecter
        </Button>
      </form>
    </>
  );
}
