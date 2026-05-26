import { S3Client, } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import fs from "fs";
import { lookup as mimeLookup } from "mime-types";
import { config } from "../config";

const s3 = new S3Client({
  region: config.AWS.REGION,
  credentials: {
    accessKeyId: config.AWS.ACCESS_KEY_ID!,
    secretAccessKey: config.AWS.SECRET_ACCESS_KEY!,
  },
});

const safeKey = (key: string) =>
  key.trim().replace(/\s+/g, "-").replace(/[^a-zA-Z0-9._\-\/]/g, "");

type UploadInput =
  | { key: string; buffer: Buffer; contentType?: string }
  | { key: string; filePath: string; contentType?: string };

export async function uploadToS3(input: UploadInput) {
  const Bucket = config.AWS.BUCKET!;
  console.log("Bucket", Bucket)
  const Key = safeKey(input.key);
  console.log("Key", Key);
  const Body = "filePath" in input ? fs.createReadStream(input.filePath) : input.buffer;

  const ContentType = input.contentType || ("filePath" in input ? (mimeLookup(input.filePath) || undefined) : undefined);

  try {
    console.log("s3")
    const uploader = new Upload({
      client: s3,
      params: {
        Bucket,
        Key,
        Body,
        ContentType,
        // If your bucket is public-read (not recommended), you can use ACL:
        // ACL: "public-read",
      },
      queueSize: 4,
      partSize: 10 * 1024 * 1024,
      leavePartsOnError: false,
    });

    const result = await uploader.done();

    const region = config.AWS.REGION!;
    console.log("region", region)
    const url = `https://${Bucket}.s3.${region}.amazonaws.com/${encodeURIComponent(Key)}`;
    console.log("url", url)
    return {
      key: Key,
      bucket: Bucket,
      etag: result.ETag,
      url,
    };
  } catch (err: any) {
    console.error("S3 Upload Error:", {
      name: err?.name,
      message: err?.message,
      code: err?.Code || err?.code,
      statusCode: err?.$metadata?.httpStatusCode,
      requestId: err?.$metadata?.requestId,
    });
    throw err;
  }
}