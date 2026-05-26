import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Contact } from "../../../model/Contact";
import Joi from "joi";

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

export const contactUpdateRouter = Router().put(
  "/:id",
  validate(schema),
  auth,
  async (req: Request, res: Response, next: NextFunction) => {
    const { email, name, region } = req.body as IBody;
    const id = req.params.id;

    const contact = await Contact.findById(id);
    if (!contact) {
      return next(new NotfoundError("Contact not found."));
    }

    contact.set({ email, name, region });
    await contact.save();

    res.status(200).json(contact);
  }
);

export const apiContactUpdate: IApi = {
  uri: "/api/contacts/:id",
  method: "PUT",
  body: {
    email: "string",
    name: "string",
    region: "string",
  },
  description: "Admin contact update api",
  validations: ["Check admin"],
  response: "IContact",
};
