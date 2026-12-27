export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-obsidian">
      <div className="relative h-12 w-12">
        <div className="absolute inset-0 rounded-full border-2 border-white/10" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-lime-iron" />
      </div>
      <p className="mt-5 font-mono text-[11px] font-bold uppercase tracking-[0.28em] text-zinc-400">
        IRON REP FITNESS
      </p>
    </div>
  );
}
