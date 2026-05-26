import { NextFunction, Router } from "express";
import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { PropertyTag } from "../../../model/PropertyTag";
import { ValidationError } from "../../../utils/error-handlers";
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

export const propertyTagCreateRouter = Router().post("/", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const {
    name,
    icon,
    sort
  }: IBody = req.body;

  let tag = await PropertyTag.findOne({
    name     : name,
    deletedAt: null
  });

  if (tag) {
    return next(new ValidationError("Ижилхэн нэртэй тааг үүсгэх боломжгүй."));
  }

  tag = await new PropertyTag({
    name        : name,
    icon        : icon,
    sort        : sort,
    createdBy   : req.admin
  }).save();

  res.status(200).json(tag);
});

export const apiPropertyTagCreate: IApi = {
  uri: "/api/property-tags",
  method: "POST",
  body: {
    name             : "string",
    icon                 : "string",
    sort          : "number",
  },
  response: "ITag",
  description: "Admin property tag create api",
  validations: ["Check admin", "Check exists tag (name)"]
}