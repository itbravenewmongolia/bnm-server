import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { IApi } from "../../pub/documentation/get-apis";
import { Contact } from "../../../model/Contact";
import { NotfoundError } from "../../../utils/error-handlers";

export const contactGetRouter = Router().get(
  "/:id",
  auth,
  async (req: Request, res: Response, next: NextFunction) => {
    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return next(new NotfoundError("Contact not found."));
    }
    res.status(200).json(contact);
  }
);

export const apiContactGet: IApi = {
  uri: "/api/contacts/:id",
  method: "GET",
  description: "Admin contact get api",
  validations: ["Check admin"],
  response: "IContact",
};
