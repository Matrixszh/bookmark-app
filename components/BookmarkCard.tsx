"use client";

import Image from "next/image";
import { CSS } from "@dnd-kit/utilities";
import { useSortable } from "@dnd-kit/sortable";
import {
  ExternalLink,
  GripVertical,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import type { Bookmark } from "@/lib/types";
import { formatHostname, ordinal } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

type BookmarkCardProps = {
  bookmark: Bookmark;
  index: number;
  onEdit: (bookmark: Bookmark) => void;
  onDelete: (bookmarkId: string) => Promise<void>;
};

export function BookmarkCard({
  bookmark,
  index,
  onEdit,
  onDelete,
}: BookmarkCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: bookmark.id });

  return (
    <article
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={`group relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/6 shadow-lg shadow-black/10 transition ${
        isDragging ? "scale-[1.02] shadow-2xl shadow-black/30" : "hover:-translate-y-1"
      }`}
    >
      <div className="relative h-48 w-full overflow-hidden">
        {bookmark.image ? (
          <Image
            src={bookmark.image}
            alt={bookmark.title}
            fill
            className="object-cover transition duration-300 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,99,132,0.35),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(59,130,246,0.25),transparent_30%),linear-gradient(135deg,rgba(13,5,18,1),rgba(17,24,39,0.92))]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute left-4 top-4 inline-flex rounded-full border border-white/12 bg-black/30 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-white/70">
          {ordinal(index)}
        </div>
        <button
          className="absolute right-4 top-4 rounded-full border border-white/12 bg-black/35 p-2 text-white/70 transition hover:text-white"
          {...attributes}
          {...listeners}
          type="button"
        >
          <GripVertical className="size-4" />
        </button>
      </div>

      <div className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {bookmark.favicon ? (
                <Image
                  src={bookmark.favicon}
                  alt=""
                  width={20}
                  height={20}
                  className="rounded-sm"
                />
              ) : null}
              <span className="truncate text-xs uppercase tracking-[0.2em] text-white/40">
                {formatHostname(bookmark.url)}
              </span>
            </div>
            <h3 className="mt-3 line-clamp-2 text-lg font-semibold text-white">
              {bookmark.title}
            </h3>
            <p className="mt-2 line-clamp-2 text-sm leading-6 text-white/55">
              {bookmark.description || "No description available for this bookmark."}
            </p>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="rounded-full p-2 text-white/45 transition hover:bg-white/8 hover:text-white"
                type="button"
              >
                <MoreHorizontal className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(bookmark)}>
                <Pencil className="size-4" />
                Edit
              </DropdownMenuItem>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <button
                    className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-red-200 transition hover:bg-white/8"
                    type="button"
                  >
                    <Trash2 className="size-4" />
                    Delete
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete bookmark?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action permanently removes the bookmark from the board.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onDelete(bookmark.id)}>
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <a
          href={bookmark.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70 transition hover:bg-white/8 hover:text-white"
        >
          Open bookmark
          <ExternalLink className="size-4" />
        </a>
      </div>
    </article>
  );
}
