import { NextFunction, Router } from "express";
import Joi from "joi";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { Image } from "../../../model/Image";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Commercial } from "../../../model/Commercial";
import { Reference } from "../../../model/Reference";

const schema = Joi.object({
  name         : Joi.string().required(),
  description  : Joi.string().required(),
  sort         : Joi.number().required(),
  mainImage    : Joi.string().required(),
  imagePosition: Joi.string().required(),
  type         : Joi.string().required(),
});

type IBody = {
  name: string,
  description: string,
  sort: number,
  mainImage: string,
  imagePosition: string,
  type: string,
}

export const commercialCreateRouter = Router().post("/", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const {
    name,
    description,
    sort,
    mainImage: imageId,
    imagePosition,
    type,
  }: IBody = req.body;

  let image = await Image.findById(imageId);
  if (!image) {
    return next(new NotfoundError("Зураг олдсонгүй."));
  }

  const reference = await Reference.findById(type);
  if (!reference) {
    return next(new NotfoundError("Төрлийн лавлагаа олдсонгүй."));
  }
  const commercial = await Commercial.create({
    name,
    description,
    mainImage:image,
    sort,
    imagePosition,
    type: reference,
  });
  res.status(200).json(commercial);
})

export const apiCommercialCreate: IApi = {
  uri: "/api/commercials",
  method: "POST",
  body: {
    name        : "string",
    description : "string",
    sort        : "number",
    image       : "string",
    imagePosition: "string",
    type        : "string",
  },
  response: "ICommercial",
  description: "Admin commercial create api",
  validations: ["Check admin", "Check image id", "Check isHomeScreen", "Check isAppScreen"]
}