import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { QueryOptions } from "mongoose";
import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { IApi } from "../../pub/documentation/get-apis";
import { Role } from "../../../model/Role";

const schema = Joi.object({
  query   : Joi.string().optional().allow(null, ""),
  userType: Joi.string().optional().allow(null, ""),
  page : Joi.number().required(),
  limit: Joi.number().required()
});

type IQuery = {
  query: string;
  userType: string;
  page: string;
  limit: string;
};

export const roleListRouter = Router().get("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    query,
    userType,
    page,
    limit
   } = req.query as IQuery;
  const filters: QueryOptions<{ $or: [] }> = {};

  if (query && query !== "") {
    filters.$or = [
      {
        name: { $regex: `${query}`, $options: "i" }
      },
      {
        description: { $regex: `${query}`, $options: "i" }
      }
    ];
  }

  if ( userType && userType !== "") {
    filters.userType = userType;
  }

  const count = await Role.countDocuments(filters);
  const rows = await Role.find(filters)
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .sort({
      _id        : -1
    });

  res.json({
    rows,
    count
  });
});

export const apiRoleList: IApi = {
  uri: "/api/roles",
  method: "GET",
  query: {
    query   : "string | null",
    userType: "string | null",
    page    : "number",
    limit   : "number",
  },
  response: {
    count: "number",
    rows: "IRole[]"
  },
  description: "Admin Role list api",
  validations: ["Check admin"]
}