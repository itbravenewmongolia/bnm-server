import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { IApi } from "../../pub/documentation/get-apis";

export const authMeRouter = Router().get("/me", auth, async( req: Request, res: Response, next: NextFunction) => {
  res.json({
    ...req.admin?.toObject(),
    permissions: req.permissions
  })
});

export const apiAuthMe: IApi = {
  uri: "/api/auth/me",
  method: "GET",
  response: "IAdmin",
  description: "Admin auth me",
  validations: []
}