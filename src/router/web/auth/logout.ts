import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { signOut } from "../../../middlewares/user-sign";
import { IApi } from "../../pub/documentation/get-apis";

export const authLogoutRouter = Router().post("/logout", appAuth(false), async (req: Request, res: Response, next: NextFunction) => {
  signOut(res);
});

export const appAuthLogout: IApi = {
  uri: "/app/auth/logout",
  method: "POST",
  response: {},
  description: "App user logout",
  validations: ["Check user"]
}