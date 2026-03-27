import Link from "next/link";
import { ArrowUpRight, FolderOpen } from "lucide-react";
import type { Board } from "@/lib/types";

type BoardCardProps = {
  board: Board;
  bookmarkCount: number;
};

export function BoardCard({ board, bookmarkCount }: BoardCardProps) {
  return (
    <Link
      href={`/board/${board.id}`}
      className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/6 p-5 transition duration-300 hover:-translate-y-1 hover:border-rose-300/30 hover:shadow-2xl hover:shadow-rose-950/20"
    >
      <div
        className="absolute inset-0 bg-cover bg-center opacity-70 transition duration-300 group-hover:scale-105"
        style={{
          backgroundImage: board.backgroundImage
            ? `linear-gradient(180deg, rgba(6,4,10,0.15), rgba(6,4,10,0.85)), url(${board.backgroundImage})`
            : "radial-gradient(circle at top left, rgba(255,82,120,0.3), transparent 45%), radial-gradient(circle at bottom right, rgba(99,102,241,0.28), transparent 35%), linear-gradient(135deg, rgba(18,5,18,0.92), rgba(7,8,20,0.92))",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

      <div className="relative flex min-h-64 flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-black/25 px-3 py-1 text-xs uppercase tracking-[0.18em] text-white/70">
            <FolderOpen className="size-3.5" />
            Board
          </div>
          <div className="rounded-full border border-white/10 bg-black/25 p-2 text-white/70 transition group-hover:text-white">
            <ArrowUpRight className="size-4" />
          </div>
        </div>

        <div>
          <div className="mb-3 inline-flex rounded-full border border-white/12 bg-black/20 px-3 py-1 text-xs font-medium text-white/70">
            {bookmarkCount} saved {bookmarkCount === 1 ? "item" : "items"}
          </div>
          <h3 className="text-2xl font-semibold text-white">{board.name}</h3>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-white/70">
            {board.description || "A focused collection ready for your next idea."}
          </p>
        </div>
      </div>
    </Link>
  );
}
