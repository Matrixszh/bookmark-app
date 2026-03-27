"use client";

import { useEffect, useMemo, useState } from "react";
import { Globe, ImagePlus, LoaderCircle, WandSparkles } from "lucide-react";
import { toast } from "sonner";
import type { Bookmark, BookmarkInput } from "@/lib/types";
import { fetchMetadata, uploadAsset } from "@/lib/api";
import { getFaviconUrl, normalizeUrl } from "@/lib/utils";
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
} from "@/components/ui/dialog";

type AddBookmarkModalProps = {
  boardId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (input: BookmarkInput, bookmarkId?: string) => Promise<void>;
  bookmark?: Bookmark | null;
};

function getInitialState(boardId: string, bookmark?: Bookmark | null) {
  return {
    boardId,
    title: bookmark?.title ?? "",
    url: bookmark?.url ?? "",
    image: bookmark?.image ?? "",
    favicon: bookmark?.favicon ?? "",
    description: bookmark?.description ?? "",
  };
}

export function AddBookmarkModal({
  boardId,
  open,
  onOpenChange,
  onSave,
  bookmark,
}: AddBookmarkModalProps) {
  const [form, setForm] = useState(getInitialState(boardId, bookmark));
  const [loading, setLoading] = useState(false);
  const [metaLoading, setMetaLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const isEditing = Boolean(bookmark);

  useEffect(() => {
    if (open) {
      setForm(getInitialState(boardId, bookmark));
    }
  }, [boardId, bookmark, open]);

  const imagePreview = useMemo(() => form.image || form.favicon, [form]);

  const handleMetadata = async () => {
    const normalizedUrl = normalizeUrl(form.url);

    if (!normalizedUrl) {
      toast.error("Enter a URL first.");
      return;
    }

    setMetaLoading(true);

    try {
      const metadata = await fetchMetadata(normalizedUrl);
      setForm((current) => ({
        ...current,
        url: metadata.url || normalizedUrl,
        title: current.title || metadata.title,
        description: current.description || metadata.description,
        image: current.image || metadata.image,
        favicon: metadata.favicon || getFaviconUrl(normalizedUrl),
      }));
      toast.success("Metadata captured.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to fetch metadata.",
      );
    } finally {
      setMetaLoading(false);
    }
  };

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setUploading(true);

    try {
      const url = await uploadAsset(file);
      setForm((current) => ({ ...current, image: url }));
      toast.success("Preview image uploaded.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleSubmit = async () => {
    const normalizedUrl = normalizeUrl(form.url);

    if (!normalizedUrl || !form.title.trim()) {
      toast.error("A valid URL and title are required.");
      return;
    }

    setLoading(true);

    try {
      await onSave(
        {
          boardId,
          title: form.title.trim(),
          url: normalizedUrl,
          image: form.image,
          favicon: form.favicon || getFaviconUrl(normalizedUrl),
          description: form.description.trim(),
        },
        bookmark?.id,
      );
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit bookmark" : "Add a new bookmark"}
          </DialogTitle>
          <DialogDescription>
            Paste a URL, fetch metadata, and refine the details before saving.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-6 grid gap-4">
          <div className="flex gap-2">
            <Input
              placeholder="https://example.com"
              value={form.url}
              onChange={(event) =>
                setForm((current) => ({ ...current, url: event.target.value }))
              }
            />
            <Button
              variant="secondary"
              onClick={handleMetadata}
              type="button"
              disabled={metaLoading}
            >
              {metaLoading ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <WandSparkles className="size-4" />
              )}
              Fetch
            </Button>
          </div>

          <Input
            placeholder="Title"
            value={form.title}
            onChange={(event) =>
              setForm((current) => ({ ...current, title: event.target.value }))
            }
          />

          <Textarea
            placeholder="Description"
            value={form.description}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                description: event.target.value,
              }))
            }
          />

          <div className="grid gap-4 lg:grid-cols-[1fr_240px]">
            <div className="space-y-4">
              <Input
                placeholder="Preview image URL"
                value={form.image}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    image: event.target.value,
                  }))
                }
              />

              <Input
                placeholder="Favicon URL"
                value={form.favicon}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    favicon: event.target.value,
                  }))
                }
              />

              <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-dashed border-white/12 bg-white/4 px-4 py-4 text-sm text-white/65 transition hover:bg-white/8">
                <span className="flex items-center gap-3">
                  <ImagePlus className="size-4" />
                  {uploading ? "Uploading custom image..." : "Upload custom image"}
                </span>
                <input
                  className="hidden"
                  type="file"
                  accept="image/*"
                  onChange={handleUpload}
                />
                {uploading ? (
                  <LoaderCircle className="size-4 animate-spin" />
                ) : null}
              </label>
            </div>

            <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/4">
              {imagePreview ? (
                <div
                  className="h-full min-h-56 bg-cover bg-center"
                  style={{ backgroundImage: `url(${imagePreview})` }}
                />
              ) : (
                <div className="flex min-h-56 flex-col items-center justify-center gap-3 text-white/35">
                  <Globe className="size-8" />
                  <p className="text-sm">Preview appears here</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="mt-6">
          <Button
            variant="secondary"
            onClick={() => onOpenChange(false)}
            type="button"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            type="button"
            disabled={loading || metaLoading || uploading}
          >
            {loading ? <LoaderCircle className="size-4 animate-spin" /> : null}
            {isEditing ? "Save changes" : "Create bookmark"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
