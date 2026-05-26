import { NextFunction, Router } from "express";
import { Request, Response } from "../../../middlewares/user-auth";
import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { IApi } from "../../pub/documentation/get-apis";
import { Contact } from "../../../model/Contact";
import { sendEmail } from "../../../utils/ses/mailer";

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
  async (req: Request, res: Response, next: NextFunction) => {
    const { email, name, region } = req.body as IBody;

    const contact = await Contact.create({
      email,
      name,
      region,
    });

    await sendEmail({
      subject: "Join the Mongolia Insider List",
      data: {
        email,
        name,
        region
      },
    });

    res.status(200).json(contact);
  }
);

export const webContactCreate: IApi = {
  uri: "/web/contacts",
  method: "POST",
  description: "Web users submit contact (email, name, region)",
  validations: [],
  body: {
    email: "string",
    name: "string",
    region: "string",
  },
  response: "IContact",
};
