import { ConciergeBell } from "lucide-react";
import Link from "next/link";

export function Brand({ locale }: { locale: string }) {
  return (
    <Link href={`/${locale}`} className="inline-flex items-center gap-2.5 text-[1.55rem] font-extrabold tracking-[-.055em]">
      <span className="grid size-10 place-items-center rounded-xl bg-[#ffb578] text-neutral-950">
        <ConciergeBell strokeWidth={2.3} />
      </span>
      PayMasa
    </Link>
  );
}
