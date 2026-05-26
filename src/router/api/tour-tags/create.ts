import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { TourTag } from "../../../model/TourTag";
import { Image } from "../../../model/Image";
import Joi from "joi";

const schema = Joi.object({
  name: Joi.string().max(100).required(),
  icon: Joi.string().optional().allow(null, ""),
  mainImage: Joi.string().optional().allow(null, ""),
  description: Joi.string().optional().allow(null, ""),
  sort: Joi.number().integer().optional().allow(null)
});

type IBody = {
  name: string;
  icon?: string | null;
  mainImage?: string | null;
  description?: string | null;
  sort?: number;
};
export const tourTagsCreateRouter = Router().post("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const { name, mainImage: iid, description, icon, sort } = req.body as IBody;

  const image = await Image.findById(iid);
  if (!image) {
    return next(new ValidationError("Зураг олдсонгүй.!"));
  }
  const tag = await TourTag.create({
    name: name,
    icon: icon,
    mainImage: image,
    sort: sort,
    description: description
  });

  res.json(tag);
});

export const apiTourTagCreate: IApi = {
  uri: "/api/tour-tags",
  method: "POST",
  body: {
    name: "string",
    mainImage: "string",
    icon: "string",
    sort: "number",
    description: "string",
  },
  response: "ITourTag",
  description: "Tour tag create api",
  validations: ["Check admin", "check image id"]
};
