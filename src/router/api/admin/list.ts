import { NextFunction, Router } from "express";
import { Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { IApi } from "../../pub/documentation/get-apis";
import { auth } from "../../../middlewares/admin-auth";
import { Admin } from "../../../model/Admin";
import { QueryOptions } from "mongoose";
import Joi from "joi";

const schema = Joi.object({
  search: Joi.string().optional(),
  page: Joi.number().required(),
  limit: Joi.number().required(),
});

type IBody = {
  search: string;
  page: number;
  limit: number;
};

export const adminListRouter = Router().get("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const { search, page, limit }= req.query as unknown as IBody;
  const filters: QueryOptions = {};

  if ( search ) {
    filters.$or = [
      { email: { $regex: search, $options: "i" } },
      { firstName: { $regex: search, $options: "i" } },
      { lastName: { $regex: search, $options: "i" } },
      { phone: { $regex: search, $options: "i" } },
    ];
  }
  const count = await Admin.countDocuments(filters);
  const rows = await Admin.find(filters)
    .skip((page - 1) * limit)
    .limit(limit)
    .populate({
      model:"Role",
      path : "role"
    })
    .lean();

  res.json({
    count: count,
    rows: rows
  });
});

export const apiAdminList: IApi = {
  uri: "/api/admins",
  method: "GET",
  query: {
    search: "string | null",
    page: "number",
    limit: "number",
  },
  response: "IAdmin[]",
  description: "Admin user list api",
  validations: ["Check admin"]
}