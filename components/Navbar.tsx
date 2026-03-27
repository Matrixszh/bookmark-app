"use client";

import Link from "next/link";
import { Command, LogOut, Plus, Sparkles } from "lucide-react";
import type { User } from "firebase/auth";
import type { Board } from "@/lib/types";
import { getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

type NavbarProps = {
  board?: Board | null;
  user: User;
  onOpenAddBookmark?: () => void;
  onSignOut: () => Promise<void>;
};

export function Navbar({
  board,
  user,
  onOpenAddBookmark,
  onSignOut,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-white/8 bg-black/10 px-5 py-4 backdrop-blur-xl">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-white/50 transition hover:bg-white/8 hover:text-white"
          >
            <Sparkles className="size-3.5" />
            Dashboard
          </Link>
          <div className="mt-3">
            <h1 className="truncate text-2xl font-semibold text-white">
              {board?.name ?? "Your workspace"}
            </h1>
            <p className="mt-1 max-w-2xl truncate text-sm text-white/50">
              {board?.description ||
                "Collect inspiration, tools, and links in one elegant board."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {onOpenAddBookmark ? (
            <Button onClick={onOpenAddBookmark} size="lg">
              <Plus className="size-4" />
              Add bookmark
              <span className="ml-1 inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2 py-1 text-[10px] uppercase tracking-[0.18em] text-white/60">
                <Command className="size-3" />
                K
              </span>
            </Button>
          ) : null}

          <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-3 py-2">
            <Avatar className="size-9">
              <AvatarImage src={user.photoURL ?? ""} alt={user.displayName ?? "User"} />
              <AvatarFallback>{getInitials(user.displayName || user.email || "LL")}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <div className="truncate text-sm font-medium text-white">
                {user.displayName || user.email}
              </div>
              <div className="truncate text-xs text-white/45">{user.email}</div>
            </div>
            <Button
              onClick={() => void onSignOut()}
              size="icon"
              variant="ghost"
              type="button"
            >
              <LogOut className="size-4" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
