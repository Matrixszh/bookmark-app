import { v2 as cloudinary } from "cloudinary";
import { getCloudinaryEnv } from "@/lib/env";

let configured = false;

export function getCloudinary() {
  if (!configured) {
    const env = getCloudinaryEnv();

    cloudinary.config({
      cloud_name: env.cloudName,
      api_key: env.apiKey,
      api_secret: env.apiSecret,
      secure: true,
    });

    configured = true;
  }

  return cloudinary;
}
