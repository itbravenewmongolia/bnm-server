import express, { NextFunction } from "express";
import { UnauthorizedError, ValidationError } from "../utils/error-handlers";
import { IPermission, Permission } from "../model/Permission";
import { ERRORS, permissions } from "../constant";
import { IAdmin, Admin } from "../model/Admin";
import fileUpload from "express-fileupload";
import { ObjectId } from "../helpers";
import { config } from "../config";
import jwt from "jsonwebtoken";

export type JwtExpPayload = {
  aid: string;
  sid: string;
}

export interface Request extends express.Request {
  admin?: IAdmin | null;
  permissions?: IPermission[];
  language?: string;
}

export type ExpressFiles = {
  file: fileUpload.UploadedFile
}

export type Response = express.Response;

export const auth = async (req: Request, res: Response, next: NextFunction) => {
  const header = `${req.headers.authorization}`;

  try {
    let decoded;
    const maresId = "68ebdff52d4c9e0f59ad58db"
    try {
      console.log("auth function ");
      decoded = jwt.verify(header?.split(" ")[1], config.JWT_API_SECRET) as JwtExpPayload;
      console.log(`🚀 ~ ${req.path} auth decoded`, decoded);
    } catch (err) {
      console.log(`🚀 ~ ${req.path} auth err`, err);
      return next(new UnauthorizedError("Хэрэглэгч олдсонгүй"));
    }
    const admin = await Admin.findOne({ _id: ObjectId(decoded?.aid) });

    if (!admin) {
      return next(new ValidationError("Админ олдсонгүй"))
    }

    req.admin = admin;
    if (admin._id.toString() === maresId) {
      req.permissions = permissions.reduce((acc, iter) => {
        return [
          ...acc,
          new Permission({
            code: iter.code,
            isFull: iter.isFull === "on",
            isRead: iter.isRead === "on",
            isWrite: iter.isWrite === "on",
            isEdit: iter.isEdit === "on",
            isRemove: iter.isRemove === "on",
            isExport: iter.isExport === "on",
            isApprove: iter.isApprove === "on"
          })
        ];
      }, [] as IPermission[]);
    } else {
      const permissions = await Permission.find({ role: req.admin.role });
      req.permissions = permissions;
    }

    console.log(`🚀 ~ ${req.path} auth middleware done`);

    next();
  } catch (err) {
    next(err);
  }
};