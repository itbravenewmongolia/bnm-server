import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { IApi } from "../../pub/documentation/get-apis";

export const authMeRouter = Router().get("/me", appAuth(true), async (req: Request, res: Response, next: NextFunction) => {
  console.log("req.sessionScope me", req.sessionScope);
  res.json(req.user);
});

export const appAuthMe: IApi = {
  uri: "/app/auth/me",
  method: "GET",
  response: "IUser",
  description: "App user auth me",
  validations: ["Check user"]
}