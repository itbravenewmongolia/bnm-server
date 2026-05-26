import express, { NextFunction } from "express";
import { ERRORS, SESSION_SCOPE } from "../constant";
import { IUser, User } from "../model/User";
import fileUpload from "express-fileupload";
import jwt from "jsonwebtoken";
import { config } from "../config";
import { NotfoundError, UnauthorizedError } from "../utils/error-handlers";
import { ObjectId } from "../helpers";

export type JwtExpPayload = {
  uid: string;
  scp: string;
}

export interface Request extends express.Request {
  user?: IUser | null;
  language?: string;
  sessionScope?: string | null;
}

export type ExpressFiles = {
  file: fileUpload.UploadedFile
}

export type Response = express.Response;

export const appAuth = (isAuthRequired: boolean) => async (req: Request, res: Response, next: NextFunction) => {
  const header = `${req.headers.authorization}`;
  const language = `${req.headers?.language}` || `en`
  try {
    let decoded;

    let user: IUser | null = null;
    const SESSION_HANDLERS = [SESSION_SCOPE.NONE, SESSION_SCOPE.FORGOT, SESSION_SCOPE.CHANGE_PASSWORD, SESSION_SCOPE.AUTHORIZED];

    if (header !== "undefined" && header && isAuthRequired === true) {
      try {
        console.log("app auth function ");
        decoded = jwt.verify(header?.split(" ")[1], config.JWT_API_SECRET) as JwtExpPayload;
        console.log(`🚀 ~ ${req.path} auth decoded`, decoded);
      } catch (err) {
        console.log(`🚀 ~ ${req.path} auth err`, err);
        return next(new UnauthorizedError("Нэвтрэх шаардлагатай.!"));
      }
    }

    if (isAuthRequired === true && !decoded) {
      return next(new UnauthorizedError("Нэвтрэх шаардлагатай.!"));
    }

    if (decoded) {
      user = await User.findOne({ _id: ObjectId(decoded?.uid) });

      if (isAuthRequired === true) {
        if (!user) {
          return next(new UnauthorizedError("Хэрэглэгч олдсонгүй"));
        }

        if ((SESSION_HANDLERS.indexOf(req.sessionScope as SESSION_SCOPE) > SESSION_HANDLERS.indexOf(decoded.scp as SESSION_SCOPE))) {
          console.log(req.sessionScope, decoded.scp);
          return next(new UnauthorizedError("Хүсэлт амжилтгүй..",));
        }
        req.sessionScope = decoded.scp;
      }
    }

    req.user = user;
    req.language = language;
    console.log(`🚀 ~ ${req.path} app auth middleware done`);

    next();
  } catch (err) {
    next(err);
  }
};