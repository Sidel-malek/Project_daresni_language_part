import Link from "next/link";
import { FaUser } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { MobileSidebar, Sidebar } from "./DashboardNav";

export default function DashboardLayout({ role, children }) {
  return (
    <div className="flex">
      <Sidebar role={role} />
      <div className="flex-grow min-w-0 h-screen overflow-y-auto bg-[#e4d9ff26]">
        <header className="h-[60px] border-b flex justify-between items-center px-5 bg-white">
          <div className="lg:invisible">
            <MobileSidebar role={role} />
          </div>
          {role === "student" && (
            <Button variant="outline" size="icon" className="rounded-full" asChild>
              <Link href="/d/student/profil" aria-label="Mon profil">
                <FaUser />
              </Link>
            </Button>
          )}
        </header>
        <main className="p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
