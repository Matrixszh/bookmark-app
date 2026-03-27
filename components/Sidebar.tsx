"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FolderPlus, ImageUp, LayoutGrid, LoaderCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Board, BoardInput } from "@/lib/types";
import { cn } from "@/lib/utils";
import { uploadAsset } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

type SidebarProps = {
  boards: Board[];
  activeBoardId?: string;
  onCreateBoard: (input: BoardInput) => Promise<string | void>;
  onDeleteBoard: (boardId: string) => Promise<void>;
};

export function Sidebar({
  boards,
  activeBoardId,
  onCreateBoard,
  onDeleteBoard,
}: SidebarProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    backgroundImage: "",
  });

  const stats = useMemo(
    () => [
      { label: "Boards", value: boards.length },
      {
        label: "Latest",
        value: boards[0]?.name ? boards[0].name.slice(0, 12) : "Start",
      },
    ],
    [boards],
  );

  const resetForm = () => {
    setForm({
      name: "",
      description: "",
      backgroundImage: "",
    });
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setUploading(true);

    try {
      const url = await uploadAsset(file);
      setForm((current) => ({ ...current, backgroundImage: url }));
      toast.success("Board cover uploaded.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleCreateBoard = async () => {
    setLoading(true);

    try {
      await onCreateBoard(form);
      toast.success("Board created.");
      resetForm();
      setOpen(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to create board.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBoard = async (boardId: string) => {
    try {
      await onDeleteBoard(boardId);
      toast.success("Board deleted.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to delete board.",
      );
    }
  };

  return (
    <aside className="flex h-full w-full max-w-80 flex-col border-r border-white/8 bg-black/15 backdrop-blur-xl">
      <div className="border-b border-white/8 px-5 py-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.24em] text-white/35">
              Workspace
            </p>
            <h2 className="mt-2 text-xl font-semibold text-white">LumiList</h2>
          </div>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="icon">
                <FolderPlus className="size-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create a new board</DialogTitle>
                <DialogDescription>
                  Give your board a name, short description, and optional
                  background image.
                </DialogDescription>
              </DialogHeader>

              <div className="mt-6 space-y-4">
                <Input
                  placeholder="Board name"
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, name: event.target.value }))
                  }
                />
                <Textarea
                  placeholder="What belongs on this board?"
                  value={form.description}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                />

                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-dashed border-white/12 bg-white/4 px-4 py-4 text-sm text-white/65 transition hover:bg-white/8">
                  <span className="flex items-center gap-3">
                    <ImageUp className="size-4" />
                    {uploading
                      ? "Uploading cover image..."
                      : form.backgroundImage
                        ? "Replace cover image"
                        : "Upload cover image"}
                  </span>
                  <input
                    className="hidden"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                  {uploading ? (
                    <LoaderCircle className="size-4 animate-spin" />
                  ) : null}
                </label>

                {form.backgroundImage ? (
                  <div
                    className="h-28 rounded-2xl border border-white/10 bg-cover bg-center"
                    style={{ backgroundImage: `url(${form.backgroundImage})` }}
                  />
                ) : null}
              </div>

              <DialogFooter className="mt-6">
                <Button
                  variant="secondary"
                  onClick={() => {
                    resetForm();
                    setOpen(false);
                  }}
                  type="button"
                >
                  Cancel
                </Button>
                <Button
                  disabled={loading || uploading || !form.name.trim()}
                  onClick={handleCreateBoard}
                  type="button"
                >
                  {loading ? <LoaderCircle className="size-4 animate-spin" /> : null}
                  Create board
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          {stats.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-white/8 bg-white/5 p-3"
            >
              <p className="text-xs uppercase tracking-[0.18em] text-white/35">
                {item.label}
              </p>
              <p className="mt-2 truncate text-sm font-medium text-white">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <div className="mb-3 flex items-center gap-2 px-2 text-xs uppercase tracking-[0.18em] text-white/30">
          <LayoutGrid className="size-3.5" />
          Boards
        </div>

        <div className="space-y-2">
          {boards.map((board) => (
            <div
              key={board.id}
              className={cn(
                "group flex items-center gap-2 rounded-2xl border px-3 py-3 transition",
                activeBoardId === board.id
                  ? "border-rose-400/30 bg-rose-400/10"
                  : "border-white/0 bg-transparent hover:border-white/8 hover:bg-white/5",
              )}
            >
              <Link
                href={`/board/${board.id}`}
                className="min-w-0 flex-1"
              >
                <div className="truncate text-sm font-medium text-white">
                  {board.name}
                </div>
                <div className="truncate text-xs text-white/45">
                  {board.description || "No description yet"}
                </div>
              </Link>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <button
                    className="rounded-xl p-2 text-white/35 transition hover:bg-white/8 hover:text-white"
                    type="button"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete board?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This removes the board and all associated bookmarks.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => handleDeleteBoard(board.id)}>
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          ))}

          {!boards.length ? (
            <div className="rounded-3xl border border-dashed border-white/10 bg-white/3 p-5 text-sm text-white/45">
              Create your first board to start organizing visual bookmarks.
            </div>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
