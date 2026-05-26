import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { IApi } from "../../pub/documentation/get-apis";
import { Reference } from "../../../model/Reference";

export const referenceGetRouter = Router().get("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const referenceId = req.params.id;

  const reference = await Reference.findById(referenceId);
  res.status(200).json(reference);
})

export const apiReferenceGet: IApi = {
  uri: "/api/references/:id",
  method: "GET",
  description: "Admin reference get api",
  validations: ["Check admin"],
  response: "IReference",
}
