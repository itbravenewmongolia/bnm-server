import { NextFunction, Router } from "express";
import { Request, Response } from "../../../middlewares/admin-auth";
import { User } from "../../../model/User";
import { auth } from "../../../middlewares/admin-auth";
import Joi from "joi";
import { QueryOptions } from "mongoose";
import { validate } from "../../../middlewares/validate.middleware";
import { IApi } from "../../pub/documentation/get-apis";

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

export const userListRouter = Router().get("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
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
  const count = await User.countDocuments(filters);
  const rows = await User.find(filters)
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  res.json({
    count: count,
    rows: rows
  });
});

export const apiUserList: IApi = {
  uri: "/api/users",
  method: "GET",
  query: {
    search: "string | null",
    page: "number",
    limit: "number",
  },
  response: "IUser[]",
  description: "Admin user list api",
  validations: ["Check admin"]
}