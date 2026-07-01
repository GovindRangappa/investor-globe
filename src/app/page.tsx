import GlobeView from "@/components/GlobeView";

export default function Home() {
  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#05070d] text-zinc-100">
      <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between border-b border-white/5 bg-gradient-to-b from-black/70 to-transparent px-6 py-3 backdrop-blur-sm">
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-semibold tracking-[0.2em] text-zinc-100 uppercase">
            Investor Globe
          </span>
          <span className="text-[10px] font-medium tracking-widest text-amber-400/80 uppercase">
            MVP
          </span>
        </div>
        <p className="hidden text-xs text-zinc-400 sm:block">
          What&apos;s happening in the world — and how it moves markets.
        </p>
      </header>

      <main className="relative flex-1">
        <GlobeView />
      </main>
    </div>
  );
}
