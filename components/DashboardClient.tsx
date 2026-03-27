"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Layers3, LayoutTemplate, LoaderCircle, Sparkles } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { AuthGuard } from "@/components/AuthGuard";
import { BoardCard } from "@/components/BoardCard";
import { Navbar } from "@/components/Navbar";
import { Sidebar } from "@/components/Sidebar";
import {
  createBoard,
  deleteBoard,
  subscribeToAllBookmarks,
  subscribeToBoards,
} from "@/lib/firestore";
import type { Board, BoardInput, Bookmark } from "@/lib/types";

export function DashboardClient() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [boards, setBoards] = useState<Board[]>([]);
  const [allBookmarks, setAllBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      return;
    }

    const unsubscribe = subscribeToBoards(user.uid, (nextBoards) => {
      setBoards(nextBoards);
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  useEffect(() => {
    if (!user) {
      return;
    }

    return subscribeToAllBookmarks(user.uid, setAllBookmarks);
  }, [user]);

  const boardCounts = useMemo(
    () =>
      boards.reduce<Record<string, number>>((accumulator, board) => {
        accumulator[board.id] = allBookmarks.filter(
          (bookmark) => bookmark.boardId === board.id,
        ).length;
        return accumulator;
      }, {}),
    [allBookmarks, boards],
  );

  const handleCreateBoard = async (input: BoardInput) => {
    if (!user) {
      return;
    }

    const boardId = await createBoard(user.uid, input);
    router.push(`/board/${boardId}`);
    return boardId;
  };

  const handleDeleteBoard = async (boardId: string) => {
    await deleteBoard(boardId);
    if (boards.length === 1) {
      router.refresh();
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.replace("/");
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(255,64,84,0.2),transparent_30%),radial-gradient(circle_at_top_right,rgba(124,58,237,0.16),transparent_25%),linear-gradient(180deg,#060107_0%,#0f0312_45%,#07020c_100%)] text-white">
        <div className="flex min-h-screen flex-col lg:flex-row">
          <Sidebar
            boards={boards}
            onCreateBoard={handleCreateBoard}
            onDeleteBoard={handleDeleteBoard}
          />

          <div className="flex flex-1 flex-col">
            {user ? (
              <Navbar user={user} onSignOut={handleSignOut} />
            ) : null}

            <main className="flex-1 px-5 py-6 sm:px-8">
              <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1.2fr_0.8fr]">
                <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/10">
                  <div className="inline-flex items-center gap-2 rounded-full border border-rose-400/20 bg-rose-400/10 px-3 py-1 text-xs uppercase tracking-[0.18em] text-rose-100">
                    <Sparkles className="size-3.5" />
                    Visual workspace
                  </div>
                  <h2 className="mt-4 text-3xl font-semibold text-white">
                    Build boards for tools, inspiration, research, and daily links
                  </h2>
                  <p className="mt-4 max-w-2xl text-sm leading-7 text-white/60">
                    Create focused collections, style them with rich cover art,
                    and jump into a board to add bookmarks with metadata, drag and
                    drop ordering, and real-time sync.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
                  <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
                    <div className="flex items-center gap-3 text-white">
                      <LayoutTemplate className="size-5 text-rose-200" />
                      <span className="text-sm font-medium">Boards ready</span>
                    </div>
                    <p className="mt-4 text-4xl font-semibold">{boards.length}</p>
                    <p className="mt-2 text-sm text-white/45">
                      Curated spaces for every context
                    </p>
                  </div>
                  <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
                    <div className="flex items-center gap-3 text-white">
                      <Layers3 className="size-5 text-indigo-200" />
                      <span className="text-sm font-medium">Collation flow</span>
                    </div>
                    <p className="mt-4 text-lg font-semibold">
                      Metadata, uploads, and ordering
                    </p>
                    <p className="mt-2 text-sm text-white/45">
                      Designed for fast capture and visual scanning
                    </p>
                  </div>
                </div>
              </section>

              <section className="mt-8">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-semibold text-white">Your boards</h3>
                    <p className="mt-1 text-sm text-white/45">
                      Select a board to manage bookmarks in real time.
                    </p>
                  </div>
                </div>

                {loading ? (
                  <div className="flex items-center gap-3 rounded-3xl border border-white/10 bg-white/4 px-5 py-4 text-sm text-white/60">
                    <LoaderCircle className="size-4 animate-spin" />
                    Loading boards
                  </div>
                ) : boards.length ? (
                  <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
                    {boards.map((board) => (
                      <BoardCard
                        key={board.id}
                        board={board}
                        bookmarkCount={boardCounts[board.id] ?? 0}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-[2rem] border border-dashed border-white/10 bg-white/4 p-10 text-center">
                    <h3 className="text-xl font-semibold text-white">
                      Start with your first board
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-white/55">
                      Use the plus button in the sidebar to create a board and add
                      a custom Cloudinary-backed cover image.
                    </p>
                  </div>
                )}
              </section>
            </main>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
