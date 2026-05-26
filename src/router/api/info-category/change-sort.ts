import Joi from "joi";
import { ERRORS } from "../../../constant";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { NotfoundError } from "../../../utils/error-handlers";
import { ObjectId } from "../../../helpers";
import { NextFunction, Router } from "express";
import { InfoCategory } from "../../../model/InfoCategory";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  sort: Joi.number().integer().required()
});

type IBody = {
  sort: number;
};
export const infoCategoryChangeSortRouter = Router().put("/change-sort", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {

  const id = req.params.id;
  const { sort } = req.body as IBody;

  let infoCategory = await InfoCategory.findOne({ deletedAt: null, _id: ObjectId(id) });
  if (!infoCategory) {
    return next(new NotfoundError(ERRORS.INFO_CATEGORY_NOTFOUND));
  }
  infoCategory = await infoCategory.set({
    sort
  }).save();

  res.json(infoCategory);
});

export const apiInfoCategoryChangeSort: IApi = {
  uri: "/api/info-categories/change-sort",
  method: "PUT",
  body: {
    sort: "number",
  },
  response: "IInfoCategory",
  description: "Info category change sort api",
  validations: ["Check admin", "Check info category id"]
};
