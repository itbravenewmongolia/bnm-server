import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Reference } from "../../../model/Reference";

export const referenceDeleteRouter = Router().delete("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const referenceId = req.params.id;
  const reference = await Reference.findById(referenceId);
  if (!reference)
    throw new NotfoundError("Лавлах сан олдсонгүй!");
  await reference.deleteOne();
  res.status(200).json({
    success: true,
  });
});

export const apiReferenceDelete: IApi = {
  uri: "/api/references/:id",
  method: "DELETE",
  description: "Admin reference delete api",
  validations: ["Check admin"],
  response: "IReference",
}
