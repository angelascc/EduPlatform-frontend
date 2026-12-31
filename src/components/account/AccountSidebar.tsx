import {
  BadgeCheck,
  ChevronRight,
  CreditCard,
  UserRound,
  UserRoundPen,
} from "lucide-react";
import Link from "next/link";
import { sections } from "@/lib/account";
import { AvatarField } from "@/components/form/AvatarField";

const icons = {
  profile: UserRoundPen,
  account: UserRound,
  subscriptions: BadgeCheck,
  purchases: CreditCard,
};

export function AccountSidebar({
  user,
  view,
  refresh,
}: {
  user: { name: string; image?: string | null };
  view: string;
  refresh: () => void;
}) {
  return (
    <aside className="min-w-0 overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-[0_8px_32px_-12px_rgba(47,33,95,0.16)]">
      <div
        aria-hidden="true"
        className="h-16 bg-landscape bg-cover bg-center bg-no-repeat md:h-28 lg:h-32"
      />
      <AvatarField user={user} refresh={refresh} />
      <nav
        aria-label="Mi cuenta"
        className="grid grid-cols-2 gap-1.5 p-3 md:grid-cols-1 md:gap-2 md:p-4 lg:p-5"
      >
        {(Object.keys(sections) as (keyof typeof sections)[]).map((key) => {
          const Icon = icons[key];
          return (
            <Link
              key={key}
              href={key === "account" ? "/account" : "/account?view=" + key}
              aria-current={key === view ? "page" : undefined}
              className="group flex min-h-12 items-center gap-2 rounded-2xl px-2 py-2 text-sm font-semibold text-muted transition-colors hover:bg-slate-50 hover:text-ink focus-visible:outline-brand aria-[current=page]:bg-violet-50 aria-[current=page]:text-brand md:min-h-16 md:gap-3 md:px-3 md:text-base lg:gap-4"
            >
              <span className="grid size-7 shrink-0 place-items-center rounded-xl transition-colors md:size-10 md:bg-slate-100 md:group-hover:bg-violet-100 md:group-aria-[current=page]:bg-brand md:group-aria-[current=page]:text-white">
                <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
              </span>
              {sections[key]}
              {key === view && (
                <ChevronRight
                  aria-hidden="true"
                  className="ml-auto hidden size-5 md:block"
                />
              )}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
