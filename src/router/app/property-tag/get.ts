import { NextFunction, Router } from "express";
import { NotfoundError } from "../../../utils/error-handlers";
import { PropertyTag } from "../../../model/PropertyTag";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { IApi } from "../../pub/documentation/get-apis";

export const propertyTagGetRouter = Router().get("/:id", appAuth(false), async (req: Request, res: Response, next: NextFunction) => {
  const id: string = req.params.id;

  const tag = await PropertyTag.findOne({
    _id      : id,
    deletedAt: null
  });

  if (!tag) {
    return next(new NotfoundError("Таг олдсонгүй"))
  }

  res.status(200).json(tag);
})

export const appPropertyTagGet: IApi = {
  uri: "/app/property-tags/:id",
  method: "GET",
  response: "ITag",
  description: "App user property tag get api",
  validations: ["Check user (not required)", "Check tag"]
}