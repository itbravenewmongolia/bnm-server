import { NextFunction, Router } from "express";
import Joi from "joi";
import { QueryOptions } from "mongoose";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { Image } from "../../../model/Image";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Reference } from "../../../model/Reference";
import { Commercial } from "../../../model/Commercial";

const schema = Joi.object({
  name        : Joi.string().required(),
  description : Joi.string().required(),
  mainImage   : Joi.string().required(),
  sort        : Joi.number().required(),
  imagePosition : Joi.string().required(),
  type        : Joi.string().required(),
});

type IBody = {
  name: string,
  description: string,
  mainImage: string,
  sort: number,
  imagePosition: string,
  type: string,
}

export const commercialUpdateRouter = Router().put("/:id", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const {
    name,
    description,
    mainImage: imageId,
    sort,
    imagePosition,
    type,
  }:IBody = req.body;

  const id = req.params.id;
  
  const filters: QueryOptions = {
    _id      : id,
    deletedAt: null
  };

  let commercial = await Commercial.findOne(filters);

  if (!commercial) {
    return next(new NotfoundError("Гэр олдсонгүй."));
  }

  let image = await Image.findById(imageId);
  if (!image) {
    return next(new NotfoundError("Зураг олдсонгүй."));
  }

  const reference = await Reference.findById(type);
  if (!reference) {
    return next(new NotfoundError("Төрлийн лавлагаа олдсонгүй."));
  }
  commercial = await commercial.set({
    name                 : name,
    description          : description,
    mainImage            : image,
    imagePosition        : imagePosition,
    sort                 : sort,
    type                 : reference,
    updatedBy            : req.admin
  }).save();

  res.status(200).json(commercial);
})

export const apiCommercialUpdate: IApi = {
  uri: "/api/commercials/:id",
  method: "PUT",
  body: {
    name                 : "string",
    description          : "string",
    image                : "string",
    sort                 : "number",
    imagePosition        : "string",
    type                 : "string",
  },
  response: "IBanner",
  description: "Admin commercials update api",
  validations: ["Check admin", "Check image id", "Check type"]
}