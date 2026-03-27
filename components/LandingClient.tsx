"use client";

import { useEffect } from "react";
import { ArrowRight, Command, FolderKanban, ImageIcon, Zap } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { useAuth } from "@/components/auth-provider";

const highlights = [
  {
    icon: FolderKanban,
    title: "Board-first structure",
    description: "Organize links into focused spaces that stay easy to scan.",
  },
  {
    icon: ImageIcon,
    title: "Visual previews",
    description: "Capture metadata, images, and favicons for every saved site.",
  },
  {
    icon: Zap,
    title: "Realtime workflow",
    description: "Sync instantly with Firestore and reorder bookmarks with drag and drop.",
  },
];

export function LandingClient() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      router.replace("/dashboard");
    }
  }, [loading, router, user]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(255,80,80,0.28),transparent_25%),radial-gradient(circle_at_80%_20%,rgba(99,102,241,0.18),transparent_18%),linear-gradient(180deg,#120108_0%,#2b0308_35%,#09010a_100%)] text-white">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center opacity-15" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,0,5,0.5),rgba(6,0,6,0.88))]" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-8 lg:px-8">
        <header className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm font-medium backdrop-blur-xl"
          >
            <span className="flex size-8 items-center justify-center rounded-full bg-rose-500 text-xs font-bold">
              LL
            </span>
            LumiList
          </Link>

          <div className="hidden items-center gap-3 rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm text-white/60 backdrop-blur-xl md:flex">
            <Command className="size-4" />
            Ctrl/Cmd + K on board pages
          </div>
        </header>

        <main className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-400/20 bg-rose-400/10 px-4 py-2 text-xs uppercase tracking-[0.22em] text-rose-100 backdrop-blur-xl">
              <ArrowRight className="size-3.5" />
              Visual bookmark manager
            </div>

            <h1 className="mt-6 text-5xl font-semibold leading-tight text-white sm:text-6xl">
              Save the web into elegant, searchable, visual boards
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-white/65 sm:text-lg">
              LumiList is a polished bookmark workspace for research, inspiration,
              and tools. Build boards, enrich links with metadata, upload visuals,
              and keep everything synced in real time.
            </p>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {highlights.map((item) => (
                <div
                  key={item.title}
                  className="rounded-[1.75rem] border border-white/10 bg-white/6 p-5 backdrop-blur-xl"
                >
                  <item.icon className="size-5 text-rose-200" />
                  <h2 className="mt-4 text-base font-semibold text-white">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-white/55">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section>{loading ? null : <AuthForm />}</section>
        </main>
      </div>
    </div>
  );
}
