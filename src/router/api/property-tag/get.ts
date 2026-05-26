import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { NotfoundError } from "../../../utils/error-handlers";
import { PropertyTag } from "../../../model/PropertyTag";
import { IApi } from "../../pub/documentation/get-apis";

export const propertyTagGetRouter = Router().get("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id: string = req.params.id;

  const tag = await PropertyTag.findOne({
    _id      : id,
    deletedAt: null
  });

  if (!tag) {
    return next(new NotfoundError("Таг олдсонгүй"))
  }

  res.status(200).json(tag);
});

export const apiPropertyTagGet: IApi = {
  uri: "/api/property-tags/:id",
  method: "GET",
  response: "ITag",
  description: "Admin property tag get api",
  validations: ["Check admin", "Check tag"]
}