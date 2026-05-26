import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { PropertyTag } from "../../../model/PropertyTag";
import { NotfoundError, ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  name        : Joi.string().max(100).required(),
  icon        : Joi.string().required(),
  sort        : Joi.number().required()
});

type IBody = {
  name : string,
  icon: string,
  sort: number,
};

export const propertyTagUpdateRouter = Router().put("/:id", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const {
    name,
    icon,
    sort
  }:IBody = req.body;

  const id = req.params.id;

  const exists = await PropertyTag.findOne({
    _id: {
      $ne: id
    },
    name     : name,
    deletedAt: null
  });

  if (exists) {
    return next(new ValidationError("Ижилхэн нэртэй тааг үүсгэх боломжгүй."))
  }

  const tag = await PropertyTag.findById(id);

  if (!tag) {
    return next(new NotfoundError("тааг олдсонгүй."))
  }

  await tag.set({
    name        : name,
    icon        : icon,
    sort        : sort,
    updatedBy   : req.admin
  }).save();

  res.status(200).json(tag);
})

export const apiPropertyTagUpdate: IApi = {
  uri: "/api/property-tags/:id",
  method: "PUT",
  body: {
    name             : "string",
    icon                 : "string",
    sort          : "number",
  },
  response: "ITag",
  description: "Admin property tag update api",
  validations: ["Check admin", "Check exists tag (name)"]
}