import Image from "next/image";
import Link from "next/link";

export function Brand({ compact = false }: { compact?: boolean }) {
  const size = compact ? "text-[19px]" : "text-lg sm:text-[23px]";

  return (
    <Link
      href="/"
      className={`flex items-center gap-1.5 font-bold tracking-[-1px] hover:text-brand sm:gap-2 ${size}`}
    >
      <Image
        src="/book_favicon.png"
        alt=""
        width={34}
        height={34}
        className="size-[1.45em]"
      />
      <span className={compact ? undefined : "max-[440px]:sr-only"}>
        Eduplatform
      </span>
    </Link>
  );
}
