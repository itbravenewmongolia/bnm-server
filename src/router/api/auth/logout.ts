import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { signOut } from "../../../middlewares/admin-sign";
import { IApi } from "../../pub/documentation/get-apis";

export const authLogoutRouter = Router().post("/logout", auth, async (req: Request, res: Response, next: NextFunction) => {
  signOut(res);
});

export const apiAuthLogout: IApi = {
  uri: "/api/auth/logout",
  method: "POST",
  response: {},
  description: "Admin logout",
  validations: []
}