import Link from "next/link";

function KoreanLogoMark() {
  return (
    <span className="inline-block h-[5.05rem] w-[5.25rem] shrink-0 sm:h-[6.75rem] sm:w-[6.95rem]">
      <svg
        role="img"
        aria-label="시시비비"
        className="h-full w-full"
        viewBox="0 0 224 218"
        fill="none"
      >
        <path d="M24 4H43V34C43 58 31 78 7 93L0 75C17 64 24 49 24 29V4Z" className="fill-coral" />
        <path d="M44 56C55 64 64 73 73 84L59 101C48 88 38 79 27 72L39 54Z" className="fill-ink" />
        <path d="M82 4H101V101H82V4Z" className="fill-ink" />

        <path d="M134 4H153V34C153 58 141 78 117 93L110 75C127 64 134 49 134 29V4Z" className="fill-ink" />
        <path d="M154 56C165 64 174 73 183 84L169 101C158 88 148 79 137 72L149 54Z" className="fill-ink" />
        <path d="M192 4H211V101H192V4Z" className="fill-ink" />

        <path d="M15 116H35V213H15V116Z" className="fill-coral" />
        <path d="M35 157H86V176H35V157Z" className="fill-ink" />
        <path d="M35 193H86V213H35V193Z" className="fill-ink" />
        <path d="M66 116H86V213H66V116Z" className="fill-ink" />
        <path d="M96 116H116V213H96V116Z" className="fill-ink" />

        <path d="M125 116H145V213H125V116Z" className="fill-ink" />
        <path d="M145 157H196V176H145V157Z" className="fill-ink" />
        <path d="M145 193H196V213H145V193Z" className="fill-ink" />
        <path d="M176 116H196V213H176V116Z" className="fill-ink" />
        <path d="M204 116H224V213H204V116Z" className="fill-ink" />
      </svg>
    </span>
  );
}

function LogoMark() {
  return (
    <span className="inline-flex items-center gap-3 sm:gap-4">
      <KoreanLogoMark />
      <span className="grid min-w-0 gap-1.5 pt-0.5">
        <span className="whitespace-nowrap text-[0.62rem] font-bold leading-none tracking-normal text-bluegray/70 sm:text-base sm:font-extrabold sm:text-bluegray lg:text-lg">
          <span className="text-coral">C</span>onflict <span className="text-coral">C</span>heck,
          {" "}
          <span className="text-coral">B</span>etter <span className="text-coral">B</span>ond
        </span>
        <span className="text-[0.82rem] font-extrabold leading-snug tracking-normal text-bluegray sm:text-base">
          시비는 가리고, 오해는 풀고
        </span>
      </span>
    </span>
  );
}

export function BrandHeader({
  subtitle,
  asLink = true,
  className = "",
}: {
  subtitle?: string;
  asLink?: boolean;
  className?: string;
}) {
  const logo = (
    <span className="inline-flex flex-col items-start">
      <LogoMark />
    </span>
  );

  return (
    <header className={`mb-6 ${className}`}>
      {asLink ? (
        <Link href="/" aria-label="시시비비 홈" className="inline-flex">
          {logo}
        </Link>
      ) : (
        logo
      )}
      {subtitle ? <p className="mt-4 text-sm font-semibold text-bluegray">{subtitle}</p> : null}
    </header>
  );
}
