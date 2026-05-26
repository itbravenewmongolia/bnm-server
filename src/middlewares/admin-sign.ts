import express, { NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config";
import { IAdmin } from "../model/Admin";

export interface Request extends express.Request {
	admin?: IAdmin | null;
	deviceImei?: string | null;
	deviceToken?: string | null;
	sessionId?: string | null;
	sessionScope?: string | null;
}

export type Response = express.Response;

type SignProps = {
	admin: IAdmin;
	refreshToken?: string;
	expiresIn?: number;
};

export const signIn = async (res: Response, { admin, refreshToken, expiresIn }: SignProps, SESSION_SCOPE = "AUTHORIZED") => {
  const accessToken = await jwt.sign(
    {
      aid: admin._id.toString(),
      scp: SESSION_SCOPE
    },
    config.JWT_API_SECRET,
    expiresIn ? { expiresIn: expiresIn } : {}
  );

  admin.set({
    sessionScope: SESSION_SCOPE,
  });
  await admin.save();

  res.cookie(config.SERVER_NAME + ".sec", accessToken, {
    expires : new Date((expiresIn || 1) * 1000),
    secure  : false, // set to true if your using https
    httpOnly: true
  });

  res.json({
    tokenType   : "Bearer",
    accessToken : accessToken,
    refreshToken: refreshToken,
    sessionState: process.env.SERVER_ENV || "DEVELOPMENT",
    sessionScope: SESSION_SCOPE
  });
};

export const signOut = (res: Response) => {
  res.clearCookie(config.SERVER_NAME + ".sec");
  res.json({});
};

export const sign = (scope?: string | null) => async (req: Request, res: Response, next: NextFunction) => {
  const { "device-token": deviceToken, "device-imei": deviceImei } = req.headers;

  try {
    req.deviceToken = deviceToken as string;
    req.deviceImei = deviceImei as string;
    req.sessionScope = scope;

    next();
  } catch (err) {
    next(err);
  }
};

export const createExpireIn = (expireIn: number, type: "hours" | "minutes") => {
  if (type === "hours") {
    const seconds = expireIn * 60 * 60;
    return Math.floor(Date.now() / 1000) + seconds;
  } else {
    // convert expireIn to seconds
    const seconds = expireIn * 60;
    return Math.floor(Date.now() / 1000) + seconds;
  }
};