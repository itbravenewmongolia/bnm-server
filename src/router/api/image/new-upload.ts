import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { ValidationError } from "../../../utils/error-handlers";
import { ERRORS } from "../../../constant";
import { imageSize } from "image-size";
import { Image } from "../../../model/Image";
import { IApi } from "../../pub/documentation/get-apis";
import crypto from "crypto";
import { uploadToS3 } from "../../../aws/upload";
import sharp from "sharp";

const IMAGE_TYPE_CONFIG = {
  main: { width: 1200, height: 675, quality: 78 },
  cover: { width: 2448, height: 700, quality: 80 },
  thumbnail: { width: 600, height: 600, quality: 72 },
  profile: { width: 400, height: 400, quality: 72 },
  service: { width: 1000, height: 1000, quality: 72 },
} as const;

type ImageUploadType = keyof typeof IMAGE_TYPE_CONFIG;

export const imageNewUploadRouter = Router().post("/:type/new-upload", auth, async (req: Request, res: Response, next: NextFunction) => {
  const type = req.params.type as ImageUploadType;
  const file = req.files?.file;
  if (!file) return next(new ValidationError(ERRORS.INVALID_FILES));

  try {
    if (!(type in IMAGE_TYPE_CONFIG)) {
      return next(new ValidationError("Зурагны формат буруу байна"));
    }

    const config = IMAGE_TYPE_CONFIG[type];
    const fileObj = Array.isArray(file) ? file[0] : file;

    const mime = (fileObj as any).mimetype as string | undefined;
    const sizeBytes = (fileObj as any).size as number | undefined;
    const maxFileSize = 25 * 1024 * 1024;

    if (sizeBytes && sizeBytes > maxFileSize) {
      return next(new ValidationError("Image size cannot exceed 25MB"));
    }

    const allowedMimes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
    if (mime && !allowedMimes.has(mime)) {
      return next(new ValidationError("Unsupported image format"));
    }

    const originalName = fileObj.name;
    let buffer = fileObj.data as Buffer;

    const isGif = mime === "image/gif";
    if (!isGif) {
      buffer = await sharp(buffer)
        .resize(config.width, config.height, {
          fit: "cover",
          position: "centre",
        })
        .webp({ quality: config.quality })
        .toBuffer();
    }

    const dims = imageSize(new Uint8Array(buffer));
    if (!dims?.width || !dims?.height) {
      return next(new ValidationError("Invalid image dimensions"));
    }

    const finalMime = isGif ? mime : "image/webp";
    const ext = isGif ? ".gif" : ".webp";
    const hash = crypto.randomBytes(8).toString("hex");
    const key = `images/${Date.now()}-${hash}${ext}`;

    const uploaded = await uploadToS3({
      key,
      buffer,
      contentType: finalMime,
    });

    const image = new Image({
      name: originalName,
      url: uploaded.url,
      key: uploaded.key,
      width: dims.width,
      height: dims.height,
      size: buffer.length,
      mime: finalMime,
    });

    await image.save();
    return res.status(200).json(image);
  } catch (error: any) {
    console.error("Image upload failed:", error?.message || error);
    return next(new ValidationError("Image upload failed"));
  }
});

export const apiImageUpload: IApi = {
  uri: "/api/images/upload",
  method: "POST",
  response: "IImage",
  description: "Admin image upload api",
  validations: ["Check admin"],
};
