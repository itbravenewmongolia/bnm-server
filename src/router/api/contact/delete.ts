import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Contact } from "../../../model/Contact";

export const contactDeleteRouter = Router().delete(
  "/:id",
  auth,
  async (req: Request, res: Response, next: NextFunction) => {
    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return next(new NotfoundError("Contact not found."));
    }
    await contact.deleteOne();
    res.status(200).json({ success: true });
  }
);

export const apiContactDelete: IApi = {
  uri: "/api/contacts/:id",
  method: "DELETE",
  description: "Admin contact delete api",
  validations: ["Check admin"],
  response: "IContact",
};
