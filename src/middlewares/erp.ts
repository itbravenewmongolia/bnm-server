import express, { NextFunction } from "express";
import { IAdmin, Admin } from "../model/Admin";
import { config } from "../config";
import jwt from "jsonwebtoken";
import { UnauthorizedError, ValidationError } from "../utils/error-handlers";

export interface Request extends express.Request {
  admin?: IAdmin | null;
}

export type Response = express.Response;

export const erp = async (req: Request, res: Response, next: NextFunction) => {
  const header = `${req.headers.authorization}`;

  try {
    let decoded;
    try {
      console.log("header", header)
      if (config.JWT_ERP_SECRET) {
        console.log("auth function ");
        decoded = jwt.verify(header?.split(" ")[1], config.JWT_ERP_SECRET);
        console.log(`🚀 ~ ${req.path} auth decoded`, decoded);
      } else {
        console.log("aldaa end")
        throw new ValidationError("Алдаа!")
      }
    } catch (err) {
      console.log("aldaa end")
      console.log(`🚀 ~ ${req.path} auth err`, err);
      return next(new UnauthorizedError("Хэрэглэгч олдсонгүй"));
    }

    console.log(`🚀 ~ ${req.path} auth middleware done`);

    next();
  } catch (err) {
    next(err);
  }
};