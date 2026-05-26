import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { IApi } from "../../pub/documentation/get-apis";
import { Contact } from "../../../model/Contact";

const schema = Joi.object({
  email: Joi.string().email().required(),
  name: Joi.string().max(200).required(),
  region: Joi.string().max(200).required(),
});

type IBody = {
  email: string;
  name: string;
  region: string;
};

export const contactCreateRouter = Router().post(
  "/",
  validate(schema),
  auth,
  async (req: Request, res: Response, next: NextFunction) => {
    const { email, name, region } = req.body as IBody;

    const contact = await Contact.create({
      email,
      name,
      region,
    });

    res.status(200).json(contact);
  }
);

export const apiContactCreate: IApi = {
  uri: "/api/contacts",
  method: "POST",
  description: "Admin contact create api",
  validations: ["Check admin"],
  body: {
    email: "string",
    name: "string",
    region: "string",
  },
  response: "IContact",
};
