import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { User } from "../../../model/User";
import { IApi } from "../../pub/documentation/get-apis";

export const userGetRouter = Router().get("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  const user = await User.findById(id);
  
  res.json(user);
});

export const apiUserGet: IApi = {
  uri: "/api/users/:id",
  method: "GET",
  response: "IUser",
  description: "Admin user get api",
  validations: ["Check admin"]
}