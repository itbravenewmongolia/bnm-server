import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { Role } from "../../../model/Role";
import { NextFunction, Router } from "express";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";

export const roleGetRouter = Router().get("/:id", auth, async (req: Request,res: Response, next: NextFunction) => {
  const id = req.params.id as string;

  const role = await Role.findById(id)
    .populate([{
      path : "permissions",
      model: "Permission"
    }]);
  if (!role) 
    return next(new NotfoundError("Таны оруулсан мэдээлэл олдсонгүй."));
  res.json(role);
});

export const apiRoleGet: IApi = {
  uri: "/api/roles/:id",
  method: "GET",
  response: {
    role: "IRole",
  },
  description: "Admin merchant get api",
  validations: ["Check admin", "Check merchant"]
}