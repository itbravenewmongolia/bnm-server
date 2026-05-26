import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { Admin } from "../../../model/Admin";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";

export const adminDeleteUserRouter = Router().delete("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  const admin = await Admin.findById(id);
  
  if ( !admin ) {
    return next(new NotfoundError("Хэрэглэгч олдсонгүй"));
  }
  
  await admin.deleteOne();
  
  res.json(admin);
});

export const apiAdminDelete: IApi = {
  uri: "/api/admins/:id",
  method: "DELETE",
  response: "IAdmin",
  description: "Admin user delete api",
  validations: ["Check admin"]
}