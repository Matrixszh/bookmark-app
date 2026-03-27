"use client";

import type { MetadataPayload } from "@/lib/types";

export async function fetchMetadata(url: string) {
  const response = await fetch("/api/metadata", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ url }),
  });

  const payload = (await response.json()) as MetadataPayload & {
    error?: string;
  };

  if (!response.ok) {
    throw new Error(payload.error ?? "Unable to fetch metadata.");
  }

  return payload;
}

export async function uploadAsset(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });

  const payload = (await response.json()) as {
    url?: string;
    error?: string;
  };

  if (!response.ok || !payload.url) {
    throw new Error(payload.error ?? "Unable to upload file.");
  }

  return payload.url;
}
