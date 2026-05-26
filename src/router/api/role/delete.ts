import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { NotfoundError } from "../../../utils/error-handlers";
import { ERRORS } from "../../../constant";
import { Role } from "../../../model/Role";
import { Permission } from "../../../model/Permission";
import { IApi } from "../../pub/documentation/get-apis";

export const roleDeleteRouter = Router().delete("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;
  const role = await Role.findById(id);
  if (!role) throw new NotfoundError(ERRORS.ROLE_NOTFOUND);

  await Permission.deleteMany({ role: role });
  await role.deleteOne();

  res.json(role);
});

export const apiRoleDelete: IApi = {
  uri: "/api/roles/:id",
  method: "DELETE",
  response: {
    role: "IRole",
  },
  description: "Admin merchant get api",
  validations: ["Check admin", "Check merchant"]
}