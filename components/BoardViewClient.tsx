"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  closestCenter,
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import { LoaderCircle, Plus, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import { AddBookmarkModal } from "@/components/AddBookmarkModal";
import { AuthGuard } from "@/components/AuthGuard";
import { BookmarkCard } from "@/components/BookmarkCard";
import { Navbar } from "@/components/Navbar";
import { Sidebar } from "@/components/Sidebar";
import {
  createBoard,
  createBookmark,
  deleteBoard,
  deleteBookmark,
  reorderBookmarks,
  subscribeToBoard,
  subscribeToBoards,
  subscribeToBookmarks,
  updateBookmark,
} from "@/lib/firestore";
import type { Board, BoardInput, Bookmark, BookmarkInput } from "@/lib/types";

type BoardViewClientProps = {
  boardId: string;
};

export function BoardViewClient({ boardId }: BoardViewClientProps) {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [boards, setBoards] = useState<Board[]>([]);
  const [board, setBoard] = useState<Board | null>(null);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBookmark, setEditingBookmark] = useState<Bookmark | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
  );

  useEffect(() => {
    if (!user) {
      return;
    }

    const unsubscribeBoards = subscribeToBoards(user.uid, setBoards);
    const unsubscribeBoard = subscribeToBoard(boardId, (nextBoard) => {
      setBoard(nextBoard);
      setLoading(false);
    });
    const unsubscribeBookmarks = subscribeToBookmarks(
      user.uid,
      boardId,
      setBookmarks,
    );

    return () => {
      unsubscribeBoards();
      unsubscribeBoard();
      unsubscribeBookmarks();
    };
  }, [boardId, user]);

  useEffect(() => {
    if (!board || !user) {
      return;
    }

    if (board.userId !== user.uid) {
      router.replace("/dashboard");
    }
  }, [board, router, user]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      const isCommandPaletteShortcut =
        (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";

      if (!isCommandPaletteShortcut) {
        return;
      }

      event.preventDefault();
      setEditingBookmark(null);
      setModalOpen(true);
    };

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const handleSaveBookmark = async (
    input: BookmarkInput,
    bookmarkId?: string,
  ) => {
    if (!user) {
      return;
    }

    if (bookmarkId) {
      await updateBookmark(bookmarkId, input);
      toast.success("Bookmark updated.");
      return;
    }

    const position = bookmarks.length
      ? bookmarks[bookmarks.length - 1].position + 1000
      : 0;

    await createBookmark(user.uid, {
      ...input,
      position,
    });
    toast.success("Bookmark created.");
  };

  const handleDeleteBookmark = async (bookmarkId: string) => {
    await deleteBookmark(bookmarkId);
    toast.success("Bookmark deleted.");
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = bookmarks.findIndex((bookmark) => bookmark.id === active.id);
    const newIndex = bookmarks.findIndex((bookmark) => bookmark.id === over.id);

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    const reordered = arrayMove(bookmarks, oldIndex, newIndex);
    setBookmarks(reordered);

    try {
      await reorderBookmarks(reordered);
    } catch (error) {
      setBookmarks(bookmarks);
      toast.error(error instanceof Error ? error.message : "Unable to reorder.");
    }
  };

  const handleCreateBoard = async (input: BoardInput) => {
    if (!user) {
      return;
    }

    const nextBoardId = await createBoard(user.uid, input);
    router.push(`/board/${nextBoardId}`);
    return nextBoardId;
  };

  const handleDeleteBoard = async (targetBoardId: string) => {
    await deleteBoard(targetBoardId);

    if (targetBoardId === boardId) {
      router.replace("/dashboard");
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.replace("/");
  };

  const boardStats = useMemo(
    () => [
      { label: "Bookmarks", value: `${bookmarks.length}` },
      {
        label: "Shortcut",
        value: "Ctrl/Cmd + K",
      },
    ],
    [bookmarks.length],
  );

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(255,64,84,0.18),transparent_28%),radial-gradient(circle_at_top_right,rgba(99,102,241,0.16),transparent_22%),linear-gradient(180deg,#050107_0%,#0d0311_48%,#050108_100%)] text-white">
        <div className="flex min-h-screen flex-col lg:flex-row">
          <Sidebar
            boards={boards}
            activeBoardId={boardId}
            onCreateBoard={handleCreateBoard}
            onDeleteBoard={handleDeleteBoard}
          />

          <div className="flex flex-1 flex-col">
            {user ? (
              <Navbar
                board={board}
                user={user}
                onOpenAddBookmark={() => {
                  setEditingBookmark(null);
                  setModalOpen(true);
                }}
                onSignOut={handleSignOut}
              />
            ) : null}

            <main className="flex-1 px-5 py-6 sm:px-8">
              {loading ? (
                <div className="flex items-center gap-3 rounded-3xl border border-white/10 bg-white/5 px-5 py-4 text-sm text-white/60">
                  <LoaderCircle className="size-4 animate-spin" />
                  Loading board
                </div>
              ) : !board ? (
                <div className="rounded-[2rem] border border-dashed border-white/10 bg-white/4 p-10 text-center">
                  <h2 className="text-2xl font-semibold text-white">
                    Board not found
                  </h2>
                  <p className="mt-3 text-sm text-white/55">
                    It may have been deleted or you might not have access to it.
                  </p>
                </div>
              ) : (
                <>
                  <section
                    className="relative overflow-hidden rounded-[2rem] border border-white/10 p-6"
                    style={{
                      backgroundImage: board.backgroundImage
                        ? `linear-gradient(135deg, rgba(5, 4, 10, 0.68), rgba(5, 4, 10, 0.92)), url(${board.backgroundImage})`
                        : "radial-gradient(circle at top left, rgba(255,87,87,0.22), transparent 25%), radial-gradient(circle at bottom right, rgba(99,102,241,0.20), transparent 30%), linear-gradient(135deg, rgba(18,5,18,0.94), rgba(7,8,20,0.88))",
                    }}
                  >
                    <div className="relative z-10 flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
                      <div className="max-w-2xl">
                        <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-black/25 px-3 py-1 text-xs uppercase tracking-[0.18em] text-white/70">
                          <Sparkles className="size-3.5" />
                          Live board
                        </div>
                        <h2 className="mt-4 text-3xl font-semibold text-white">
                          {board.name}
                        </h2>
                        <p className="mt-3 text-sm leading-7 text-white/65">
                          {board.description ||
                            "Save the links that matter, reorder them naturally, and keep the collection perfectly in sync."}
                        </p>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        {boardStats.map((item) => (
                          <div
                            key={item.label}
                            className="rounded-2xl border border-white/12 bg-black/25 px-4 py-4"
                          >
                            <p className="text-xs uppercase tracking-[0.18em] text-white/40">
                              {item.label}
                            </p>
                            <p className="mt-2 text-sm font-medium text-white">
                              {item.value}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </section>

                  <section className="mt-8">
                    <div className="mb-5 flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-semibold text-white">
                          Bookmarks
                        </h3>
                        <p className="mt-1 text-sm text-white/45">
                          Drag cards to reorder them. Changes sync instantly through Firestore.
                        </p>
                      </div>

                      <button
                        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
                        onClick={() => {
                          setEditingBookmark(null);
                          setModalOpen(true);
                        }}
                        type="button"
                      >
                        <Plus className="size-4" />
                        Add bookmark
                      </button>
                    </div>

                    {bookmarks.length ? (
                      <DndContext
                        collisionDetection={closestCenter}
                        onDragEnd={handleDragEnd}
                        sensors={sensors}
                      >
                        <SortableContext
                          items={bookmarks.map((bookmark) => bookmark.id)}
                          strategy={rectSortingStrategy}
                        >
                          <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
                            {bookmarks.map((bookmark, index) => (
                              <BookmarkCard
                                key={bookmark.id}
                                bookmark={bookmark}
                                index={index}
                                onDelete={handleDeleteBookmark}
                                onEdit={(target) => {
                                  setEditingBookmark(target);
                                  setModalOpen(true);
                                }}
                              />
                            ))}
                          </div>
                        </SortableContext>
                      </DndContext>
                    ) : (
                      <div className="rounded-[2rem] border border-dashed border-white/10 bg-white/4 p-10 text-center">
                        <h3 className="text-xl font-semibold text-white">
                          No bookmarks yet
                        </h3>
                        <p className="mt-3 text-sm leading-6 text-white/55">
                          Press the add button or use Ctrl/Cmd + K to capture a new bookmark.
                        </p>
                      </div>
                    )}
                  </section>
                </>
              )}
            </main>
          </div>
        </div>

        <AddBookmarkModal
          boardId={boardId}
          open={modalOpen}
          onOpenChange={(nextOpen) => {
            setModalOpen(nextOpen);
            if (!nextOpen) {
              setEditingBookmark(null);
            }
          }}
          onSave={handleSaveBookmark}
          bookmark={editingBookmark}
        />
      </div>
    </AuthGuard>
  );
}
