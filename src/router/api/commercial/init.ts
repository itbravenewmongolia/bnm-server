import { NextFunction, Router } from "express";
import Joi from "joi";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { Image } from "../../../model/Image";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Commercial } from "../../../model/Commercial";
import { Reference } from "../../../model/Reference";

export const commercialCreateInitRouter = Router().post("/init", auth, async (req: Request, res: Response, next: NextFunction) => {
  const reference = await Reference.find({type: "COMMERCIAL"});
  if (!reference) {
    return next(new NotfoundError("Төрлийн лавлагаа олдсонгүй."));
  }

  let sort = 1;
  for ( const ref of reference ) {
    await Commercial.create({
      name         : ref.name,
      description  : ref.description,
      sort         : sort,
      imagePosition: "MEDIUM"
    });
    sort += 1;
  }

  res.status(200).json({});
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