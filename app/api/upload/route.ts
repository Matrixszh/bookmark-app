import { z } from "zod";
import { getCloudinary } from "@/lib/cloudinary";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const allowedTypes = z.enum([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

function uploadBuffer(buffer: Buffer, folder: string) {
  const cloudinary = getCloudinary();

  return new Promise<string>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        overwrite: false,
        transformation: [
          {
            fetch_format: "auto",
            quality: "auto",
          },
        ],
      },
      (error, result) => {
        if (error || !result?.secure_url) {
          reject(error ?? new Error("Cloudinary upload failed."));
          return;
        }

        resolve(result.secure_url);
      },
    );

    stream.end(buffer);
  });
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return Response.json({ error: "Image file is required." }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return Response.json(
        { error: "Image must be 5MB or smaller." },
        { status: 400 },
      );
    }

    const fileType = allowedTypes.safeParse(file.type);

    if (!fileType.success) {
      return Response.json(
        { error: "Unsupported image type." },
        { status: 400 },
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const secureUrl = await uploadBuffer(
      Buffer.from(arrayBuffer),
      "lumilist-assets",
    );

    return Response.json({ url: secureUrl });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error ? error.message : "Unable to upload image.",
      },
      { status: 500 },
    );
  }
}
