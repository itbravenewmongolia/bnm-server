import express, { NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config";
import { IUser } from "../model/User";

export interface Request extends express.Request {
  user?: IUser | null;
  sessionId?: string | null;
  sessionScope?: string | null;
}

export type Response = express.Response;

type SignProps = {
  user: IUser;
  refreshToken?: string;
  expiresIn?: number;
};

export const signIn = async (res: Response, { user, refreshToken, expiresIn }: SignProps, SESSION_SCOPE = "AUTHORIZED") => {
  const accessToken = await jwt.sign(
    {
      uid: user._id.toString(),
      scp: SESSION_SCOPE
    },
    config.JWT_API_SECRET,
    expiresIn ? { expiresIn: expiresIn } : {}
  );

  user.set({
    sessionScope: SESSION_SCOPE,
  });
  await user.save();

  res.cookie(config.JWT_API_SECRET + ".sec", accessToken, {
    expires: new Date((expiresIn || 1) * 1000),
    secure: false, // set to true if your using https
    httpOnly: true
  });

  res.json({
    tokenType: "Bearer",
    accessToken: accessToken,
    refreshToken: refreshToken,
    sessionState: process.env.SERVER_ENV || "DEVELOPMENT",
    sessionScope: SESSION_SCOPE
  });
};

export const signOut = (res: Response) => {
  res.clearCookie(config.JWT_API_SECRET + ".sec");
  res.json({});
};

export const sign = (scope?: string | null) => async (req: Request, res: Response, next: NextFunction) => {
  try {
    console.log("req.sessionScope before", req.sessionScope);
    req.sessionScope = scope;
    console.log("req.sessionScope after", req.sessionScope);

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