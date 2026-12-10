import { randomUUID } from "node:crypto";
import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import {
  PayloadTooLargeException,
  UnsupportedMediaTypeException,
} from "@nestjs/common";
import {
  AWS_ACCESS_KEY_ID,
  AWS_ENDPOINT_URL_S3,
  AWS_REGION,
  AWS_SECRET_ACCESS_KEY,
  S3_BUCKET,
  S3_PUBLIC_URL,
} from "../config/env";

// The only types we store, each with the extension its key gets.
export const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

// Checked here, before anything is uploaded, so every endpoint that stores an
// image gets the same rules. Returns the extension for the key.
export function checkImage(contentType: string, size: number): string {
  const extension = IMAGE_TYPES[contentType];
  if (!extension) {
    throw new UnsupportedMediaTypeException(
      `Only ${Object.keys(IMAGE_TYPES).join(", ")} images are accepted`,
    );
  }
  if (size > MAX_IMAGE_BYTES) {
    throw new PayloadTooLargeException(
      `Images can be at most ${MAX_IMAGE_BYTES / 1024 / 1024} MB`,
    );
  }
  return extension;
}

// Keys come from the server, never from the client, so an upload can't
// overwrite or guess another one: <folder>/<uuid>.<ext>.
export function imageKey(folder: string, extension: string): string {
  if (!/^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(folder)) {
    throw new Error(`Invalid storage folder: ${folder}`);
  }
  return `${folder}/${randomUUID()}.${extension}`;
}

export function publicUrl(key: string): string {
  return `${S3_PUBLIC_URL.replace(/\/+$/, "")}/${key}`;
}

const s3 = new S3Client({
  endpoint: AWS_ENDPOINT_URL_S3,
  region: AWS_REGION,
  credentials: {
    accessKeyId: AWS_ACCESS_KEY_ID,
    secretAccessKey: AWS_SECRET_ACCESS_KEY,
  },
  // Neon only accepts path-style URLs (<endpoint>/<bucket>/<key>).
  forcePathStyle: true,
  // Recent SDK versions add checksums that S3-compatible stores may reject;
  // Neon's docs ask for this setting.
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
});

// Stores an image under a new key in `folder` and returns the key, to save in
// the database, and the public URL browsers load it from.
export async function uploadImage(
  folder: string,
  body: Uint8Array,
  contentType: string,
): Promise<{ key: string; url: string }> {
  const extension = checkImage(contentType, body.byteLength);
  const key = imageKey(folder, extension);
  await s3.send(
    new PutObjectCommand({
      Bucket: S3_BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  );
  return { key, url: publicUrl(key) };
}

export async function deleteImage(key: string): Promise<void> {
  await s3.send(new DeleteObjectCommand({ Bucket: S3_BUCKET, Key: key }));
}
