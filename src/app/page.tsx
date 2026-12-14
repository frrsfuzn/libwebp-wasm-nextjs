import MainConverter from "@/components/MainConverter";
import {
  DownloadIcon,
  ImageIcon,
  LockIcon,
  SparkleIcon,
  UploadIcon,
} from "@/components/Icons";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "WebP Studio — Make every image web-ready",
  description:
    "Convert JPG, PNG, GIF, and other images to lightweight WebP files entirely in your browser.",
};

const workflow = [
  {
    number: "01",
    title: "Drop in your images",
    copy: "Choose one image or a whole batch. Everything stays on this device.",
    icon: UploadIcon,
  },
  {
    number: "02",
    title: "Pick your quality",
    copy: "Choose a preset or fine-tune the balance between size and detail.",
    icon: SparkleIcon,
  },
  {
    number: "03",
    title: "Save the WebP",
    copy: "Download files individually or grab the whole optimized batch at once.",
    icon: DownloadIcon,
  },
];

export default function Home() {
  return (
    <main className="relative isolate min-h-screen overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20 bg-[linear-gradient(rgba(25,33,27,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(25,33,27,0.035)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:linear-gradient(to_bottom,black,transparent_62%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-20 -z-10 h-[28rem] w-[28rem] rounded-full bg-lime-300/45 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-52 top-[34rem] -z-10 h-[32rem] w-[32rem] rounded-full bg-forest-100/80 blur-[110px]"
      />

      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-6 sm:px-8 lg:px-12">
        <a
          href="#converter"
          className="group flex items-center gap-3 rounded-xl"
          aria-label="WebP Studio home"
        >
          <span className="relative block h-11 w-11" aria-hidden="true">
            <span className="absolute inset-1 rotate-[-8deg] rounded-[14px] bg-forest-900" />
            <span className="absolute inset-0 flex rotate-[4deg] items-center justify-center rounded-[14px] border border-forest-900/10 bg-lime-300 text-forest-900 shadow-sm transition-transform duration-300 group-hover:rotate-0">
              <ImageIcon className="h-5 w-5" />
            </span>
          </span>
          <span>
            <span className="block font-display text-lg font-black tracking-[-0.04em]">
              WebP <span className="text-forest-600">Studio</span>
            </span>
            <span className="hidden text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted sm:block">
              Lighter images, naturally
            </span>
          </span>
        </a>

        <nav className="flex items-center gap-2 sm:gap-4" aria-label="Main navigation">
          <span className="hidden items-center gap-2 rounded-full border border-forest-700/10 bg-paper/75 px-3.5 py-2 text-xs font-bold text-forest-700 backdrop-blur md:flex">
            <span className="h-2 w-2 rounded-full bg-forest-500 shadow-[0_0_0_4px_rgba(35,135,104,0.12)]" />
            Private by design
          </span>
          <a
            href="#how-it-works"
            className="rounded-full px-3 py-2 text-sm font-bold text-ink-muted transition-colors hover:text-ink sm:px-4"
          >
            How it works
          </a>
        </nav>
      </header>

      <section className="mx-auto max-w-6xl px-5 pb-10 pt-12 text-center sm:px-8 sm:pt-20 lg:pb-14 lg:pt-24">
        <div className="mx-auto inline-flex animate-fade-up items-center gap-2 rounded-full border border-forest-700/10 bg-paper/80 px-3.5 py-2 text-[11px] font-black uppercase tracking-[0.16em] text-forest-700 shadow-sm backdrop-blur sm:text-xs">
          <SparkleIcon className="h-3.5 w-3.5" />
          Browser-native image compression
        </div>

        <h1 className="mx-auto mt-7 max-w-5xl animate-fade-up font-display text-[clamp(3.1rem,8.6vw,6.7rem)] font-black leading-[0.9] tracking-[-0.07em] [animation-delay:80ms]">
          Make every image
          <span className="relative mt-2 block text-forest-700">
            web-ready.
            <span
              aria-hidden="true"
              className="absolute -bottom-1 left-[3%] -z-10 h-[18%] w-[94%] -rotate-1 rounded-full bg-lime-300/85 sm:-bottom-2"
            />
          </span>
        </h1>

        <p className="mx-auto mt-7 max-w-2xl animate-fade-up text-base leading-7 text-ink-muted [animation-delay:150ms] sm:text-lg sm:leading-8">
          Shrink JPG, PNG, GIF, and more into crisp WebP files. No uploads, no
          accounts, and no waiting for a server.
        </p>

        <div className="mx-auto mt-7 flex max-w-2xl animate-fade-up flex-wrap items-center justify-center gap-x-5 gap-y-3 text-xs font-bold text-ink-muted [animation-delay:220ms] sm:text-sm">
          <span className="flex items-center gap-2">
            <LockIcon className="h-4 w-4 text-forest-600" />
            100% local processing
          </span>
          <span className="hidden h-1 w-1 rounded-full bg-ink/20 sm:block" />
          <span className="flex items-center gap-2">
            <SparkleIcon className="h-4 w-4 text-forest-600" />
            WASM powered
          </span>
          <span className="hidden h-1 w-1 rounded-full bg-ink/20 sm:block" />
          <span>Batch friendly</span>
        </div>
      </section>

      <section
        id="converter"
        className="relative z-10 mx-auto w-full max-w-6xl scroll-mt-6 px-4 sm:px-8"
      >
        <MainConverter />
      </section>

      <section
        id="how-it-works"
        className="relative mx-auto mt-24 max-w-6xl scroll-mt-8 px-5 pb-20 sm:px-8 lg:mt-32"
      >
        <div className="flex flex-col justify-between gap-6 border-b border-ink/10 pb-10 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-forest-600">
              Three tiny steps
            </p>
            <h2 className="mt-3 max-w-xl font-display text-4xl font-black leading-[0.98] tracking-[-0.055em] sm:text-5xl">
              Fast enough to stay in your flow.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-ink-muted sm:text-base">
            WebP Studio uses WebAssembly to do the hard work in your browser.
            Your original images never leave your device.
          </p>
        </div>

        <div className="grid gap-3 pt-4 md:grid-cols-3">
          {workflow.map(({ number, title, copy, icon: Icon }) => (
            <article
              key={number}
              className="group rounded-[1.6rem] border border-transparent px-5 py-7 transition-all duration-300 hover:border-ink/10 hover:bg-paper/70 sm:px-6"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-xs font-black tracking-[0.18em] text-ink-muted">
                  {number}
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-paper text-forest-700 shadow-sm ring-1 ring-ink/5 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
                  <Icon className="h-[18px] w-[18px]" />
                </span>
              </div>
              <h3 className="mt-10 font-display text-xl font-black tracking-[-0.035em]">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-ink-muted">{copy}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="border-t border-ink/10 px-5 py-7">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-center text-xs text-ink-muted sm:flex-row sm:text-left">
          <p>WebP Studio · Private, browser-side image conversion.</p>
          <p>
            Created by{" "}
            <a
              href="https://frrsfuzn.github.io/"
              target="_blank"
              rel="noreferrer"
              className="font-bold text-forest-700 underline decoration-forest-300 decoration-2 underline-offset-4 transition-colors hover:text-forest-900"
            >
              Mochamad Farras Fauzan
            </a>
          </p>
        </div>
      </footer>
    </main>
  );
}
