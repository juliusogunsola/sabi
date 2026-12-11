import Link from "next/link";
import { SiteHeader } from "@/components/site-header";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-neutral-950">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-6 py-16">
        <section className="w-full max-w-3xl text-center">
          <h1 className="text-4xl leading-tight font-bold tracking-tight">
            Course answers with real APA sources
          </h1>
          <p className="mx-auto mt-4 max-w-sm text-base text-neutral-800">
            Built for Nigerian undergraduates to study faster and cite with
            confidence.
          </p>
          <Link
            href="/sign-up"
            className="mt-5 inline-flex h-10 items-center rounded bg-neutral-950 px-5 text-[15px] font-semibold text-white hover:bg-neutral-800"
          >
            Sign up
          </Link>
        </section>
      </main>
    </div>
  );
}
