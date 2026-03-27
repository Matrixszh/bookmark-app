"use client";

import { useMemo, useState, type FormEvent } from "react";
import { LoaderCircle, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Mode = "signin" | "signup";

export function AuthForm() {
  const router = useRouter();
  const { signIn, signInWithGoogle, signUp, authAvailable } = useAuth();
  const [mode, setMode] = useState<Mode>("signin");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const heading = useMemo(
    () =>
      mode === "signin"
        ? {
            title: "Welcome back",
            description:
              "Sign in to manage boards, capture inspiration, and keep your links beautifully organized.",
          }
        : {
            title: "Create your LumiList workspace",
            description:
              "Start with a clean visual bookmarking workflow built for fast curation and everyday research.",
          },
    [mode],
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    try {
      if (mode === "signin") {
        await signIn(form.email, form.password);
      } else {
        await signUp(form.name, form.email, form.password);
      }

      router.push("/dashboard");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Authentication failed.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);

    try {
      await signInWithGoogle();
      router.push("/dashboard");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Google sign-in failed.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (!authAvailable) {
    return (
      <div className="rounded-3xl border border-amber-400/20 bg-amber-400/10 p-6 text-sm text-amber-100">
        Add the Firebase environment variables before using authentication.
      </div>
    );
  }

  return (
    <div className="rounded-[2rem] border border-white/10 bg-white/8 p-8 shadow-2xl shadow-black/30 backdrop-blur-xl">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-rose-400/20 bg-rose-400/10 px-3 py-1 text-xs font-medium tracking-[0.18em] text-rose-100 uppercase">
            <Sparkles className="size-3.5" />
            Visual bookmarks
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-white">{heading.title}</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-white/60">
              {heading.description}
            </p>
          </div>
        </div>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        {mode === "signup" ? (
          <Input
            placeholder="Full name"
            value={form.name}
            onChange={(event) =>
              setForm((current) => ({ ...current, name: event.target.value }))
            }
            required
          />
        ) : null}

        <Input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(event) =>
            setForm((current) => ({ ...current, email: event.target.value }))
          }
          required
        />

        <Input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(event) =>
            setForm((current) => ({ ...current, password: event.target.value }))
          }
          required
          minLength={6}
        />

        <Button className="w-full" disabled={loading} type="submit">
          {loading ? <LoaderCircle className="size-4 animate-spin" /> : null}
          {mode === "signin" ? "Sign in" : "Create account"}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-white/30">
        <div className="h-px flex-1 bg-white/10" />
        or continue
        <div className="h-px flex-1 bg-white/10" />
      </div>

      <Button
        className="w-full"
        variant="secondary"
        disabled={loading}
        onClick={handleGoogle}
        type="button"
      >
        Continue with Google
      </Button>

      <div className="mt-6 text-sm text-white/50">
        {mode === "signin" ? "Need an account?" : "Already have an account?"}{" "}
        <button
          className="font-medium text-white transition hover:text-rose-200"
          onClick={() =>
            setMode((current) => (current === "signin" ? "signup" : "signin"))
          }
          type="button"
        >
          {mode === "signin" ? "Create one" : "Sign in"}
        </button>
      </div>
    </div>
  );
}
