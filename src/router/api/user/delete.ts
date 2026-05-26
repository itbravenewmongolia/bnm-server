import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { User } from "../../../model/User";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";

export const userDeleteUserRouter = Router().delete("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  const user = await User.findById(id);

  if (!user) {
    return next(new NotfoundError("Хэрэглэгч олдсонгүй"));
  }

  await user.deleteOne();

  res.json(user);
});

export const apiUserDelete: IApi = {
  uri: "/api/users/:id",
  method: "DELETE",
  response: "IUser",
  description: "Admin user delete api",
  validations: ["Check admin"]
}