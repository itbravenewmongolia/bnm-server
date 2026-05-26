import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { ValidationError } from "../../../utils/error-handlers";
import { ERRORS } from "../../../constant";
import { imageSize } from "image-size";
import { Image } from "../../../model/Image";
import { IApi } from "../../pub/documentation/get-apis";
import crypto from "crypto";
import { uploadToS3 } from "../../../aws/upload";

export const imageUploadRouter = Router().post(
  "/upload",
  auth,
  async (req: Request, res: Response, next: NextFunction) => {
    const file = req.files?.file;
    if (!file) return next(new ValidationError(ERRORS.INVALID_FILES));

    try {
      const fileObj = Array.isArray(file) ? file[0] : file;

      const mime = (fileObj as any).mimetype as string | undefined;
      const sizeBytes = (fileObj as any).size as number | undefined;
      console.log("mime", mime);
      console.log("sizeByes", sizeBytes);
      const MAX = 10 * 1024 * 1024;
      if (sizeBytes && sizeBytes > MAX) {
        return next(new ValidationError(ERRORS.INVALID_FILES));
      }

      const allowed = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
      if (mime && !allowed.has(mime)) {
        return next(new ValidationError(ERRORS.INVALID_FILES));
      }

      const originalName = fileObj.name;
      const buffer = fileObj.data as Buffer;

      const dims = imageSize(new Uint8Array(buffer));
      if (!dims?.width || !dims?.height) {
        return next(new ValidationError(ERRORS.INVALID_FILES));
      }
      console.log("size", dims.width, dims.height)
      const ext = originalName.includes(".") ? "." + originalName.split(".").pop() : "";
      const hash = crypto.randomBytes(8).toString("hex");
      const key = `images/${Date.now()}-${hash}${ext}`;

      const uploaded = await uploadToS3({
        key,
        buffer,
        contentType: mime,
      });

      const image = new Image({
        name: originalName,
        url: uploaded.url,
        key: uploaded.key,
        width: dims.width,
        height: dims.height,
        size: sizeBytes,
        mime,
      });

      await image.save();
      return res.status(200).json(image);
    } catch (error: any) {
      console.error("Image upload failed:", error?.message || error);
      return next(new ValidationError("Image upload failed"));
    }
  }
);

export const apiImageUpload: IApi = {
  uri: "/api/images/upload",
  method: "POST",
  response: "IImage",
  description: "Admin image upload api",
  validations: ["Check admin"],
};