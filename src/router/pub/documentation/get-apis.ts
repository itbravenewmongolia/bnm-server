import { NextFunction, Router } from "express";
import { Request, Response } from "../../../middlewares/user-auth";
import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { DOCUMENTED_APIS } from "./api-list";

const schema = Joi.object({
  prefix: Joi.string().optional().allow(null, ""),
  root: Joi.string().optional().allow(null, ""),
});

type IQuery = {
  prefix: string;
  root: string;
};

export const documentationGetApisRouter = Router().get(
  "/apis",
  validate(schema),
  async (req: Request, res: Response, next: NextFunction) => {
    res.status(200).json(DOCUMENTED_APIS);
  }
);

export interface IApi {
  uri: string;
  method: "GET" | "POST" | "PUT" | "DELETE";
  query?: Record<string, string>;
  body?: Record<string, string>;
  response: Record<string, string> | Record<string, string>[] | string;
  description: string | "";
  validations: string[];
}
