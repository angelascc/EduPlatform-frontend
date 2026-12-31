import Link from "next/link";
import { Suspense } from "react";
import { SessionLinks } from "@/components/auth/SessionLinks";
import { Brand } from "./Brand";
import { CourseSearch } from "@/components/form/CourseSearch";

export function Navbar() {
  return (
    <header className="border-b border-violet-100">
      <nav
        className="relative mx-auto flex w-[94%] max-w-site flex-wrap items-center gap-3 py-4 text-sm font-semibold sm:gap-5 lg:min-h-21 lg:flex-nowrap"
        aria-label="Principal"
      >
        <Brand />
        <Link href="/courses" className="hover:text-brand">
          Catálogo
        </Link>
        <Suspense
          fallback={<span className="ml-auto size-10 lg:h-12 lg:flex-1" />}
        >
          <CourseSearch />
        </Suspense>
        <SessionLinks />
      </nav>
    </header>
  );
}
