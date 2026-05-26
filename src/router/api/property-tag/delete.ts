import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { Property } from "../../../model/Property";
import { NotfoundError, ValidationError } from "../../../utils/error-handlers";
import { PropertyTag } from "../../../model/PropertyTag";
import { IApi } from "../../pub/documentation/get-apis";

export const propertyTagDeleteRouter = Router().delete("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const tag = await PropertyTag.findById(id);

  if (!tag) {
    return next(new NotfoundError("Таг олдсонгүй"));
  }

  const property = await Property.findOne({
    tags: {
      $in: tag
    },
    deletedAt: null
  });

  if (property) {
    return next(new ValidationError("Энэ тагаар гэр үүсгэгдсэн тул устгах боломжгүй."))
  }

  await tag.set({
    deletedAt: new Date(),
    deletedBy: req.admin
  }).save();

  res.status(200).json({
    success: true
  });
})

export const apiPropertyTagDelete: IApi = {
  uri: "/api/property-tags/:id",
  method: "DELETE",
  response: {
    success: "true"
  },
  description: "Admin property tag delete api",
  validations: ["Check admin", "Check tag", "Check exists property"]
}