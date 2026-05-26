import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { Admin } from "../../../model/Admin";
import { IApi } from "../../pub/documentation/get-apis";

export const adminGetRouter = Router().get("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  const admin = await Admin.findById(id)
    .populate({
      model:"Role",
      path : "role"
    })
  
  res.json(admin);
});

export const apiAdminGet: IApi = {
  uri: "/api/admins/:id",
  method: "GET",
  response: "IUser",
  description: "Admin user get api",
  validations: ["Check admin"]
}