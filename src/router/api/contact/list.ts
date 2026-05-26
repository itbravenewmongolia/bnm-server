import { NextFunction, Router } from "express";
import { validate } from "../../../middlewares/validate.middleware";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { IApi } from "../../pub/documentation/get-apis";
import { Contact } from "../../../model/Contact";
import Joi from "joi";
const schema = Joi.object({
  query: Joi.string().optional().allow(null, ""),
  page: Joi.number().required(),
  limit: Joi.number().required(),
});

type IQuery = {
  query: string;
  page: string;
  limit: string;
};

export const contactListRouter = Router().get(
  "/",
  validate(schema),
  auth,
  async (req: Request, res: Response, next: NextFunction) => {
    const { query, page, limit } = req.query as IQuery;

    const filters: Record<string, unknown> = {
      to: { $exists: false }
    };

    if (query && query !== "") {
      filters.$or = [
        { email: { $regex: query, $options: "i" } },
        { name: { $regex: query, $options: "i" } },
        { region: { $regex: query, $options: "i" } },
      ];
    }

    const count = await Contact.countDocuments(filters);
    const rows = await Contact.find(filters)
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    res.status(200).json({
      rows,
      count,
    });
  }
);

export const apiContactList: IApi = {
  uri: "/api/contacts",
  method: "GET",
  description: "Admin contact list api",
  validations: ["Check admin"],
  response: "IContact",
};
