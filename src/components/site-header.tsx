import Link from "next/link";

const navLinks = [
  { href: "#pricing", label: "Pricing" },
  { href: "#testimonials", label: "Testimonials" },
  { href: "#about", label: "About" },
  { href: "#faq", label: "FAQ" },
];

function LogoMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
      <rect width="24" height="24" rx="4" fill="currentColor" />
      <rect x="6" y="6" width="5" height="12" rx="1" fill="white" />
      <rect x="13" y="6" width="5" height="12" rx="1" fill="white" />
    </svg>
  );
}

export function SiteHeader() {
  return (
    <header className="border-b border-neutral-300 bg-white">
      <div className="mx-auto flex h-[60px] max-w-6xl items-center justify-between px-10">
        <Link
          href="/"
          className="flex items-center gap-2 text-xl font-semibold text-neutral-950"
        >
          <LogoMark />
          Sabi
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[15px] font-medium text-neutral-800 hover:text-neutral-950"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link
            href="/sign-in"
            className="inline-flex h-10 items-center rounded border border-neutral-800 px-4 text-[15px] font-semibold text-neutral-950 hover:bg-neutral-50"
          >
            Log in
          </Link>
          <Link
            href="/sign-up"
            className="inline-flex h-10 items-center rounded bg-neutral-950 px-4 text-[15px] font-semibold text-white hover:bg-neutral-800"
          >
            Sign up
          </Link>
        </div>
      </div>
    </header>
  );
}
