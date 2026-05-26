import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { IApi } from "../../pub/documentation/get-apis";
import { IReference, Reference } from "../../../model/Reference";
import { NotfoundError } from "../../../utils/error-handlers";

const schema = Joi.object({
  parentId: Joi.string().max(45).optional(),
  type: Joi.string().max(100).required(),
  sort: Joi.number().required(),
  name: Joi.string().max(100).required(),
  description: Joi.string().max(500).required(),
});
type IBody = {
  parentId: string;
  type: string;
  sort: number;
  name: string;
  description: string;
};
export const referenceCreateRouter = Router().post("/", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const {
    parentId,
    type,
    sort,
    name,
    description
  } = req.body as IBody;
  let parent: IReference | null = null;
  if (parentId) {
    parent = await Reference.findById(parentId);
    if (!parent) {
      return next(new NotfoundError("Эцэг лавлах сан олдсонгүй."));
    }
  }

  const reference = await Reference.create({
    parent: parent,
    type,
    sort,
    name,
    description,
  });

  res.status(200).json(reference);
})

export const apiReferenceCreate: IApi = {
  uri: "/api/references",
  method: "POST",
  description: "Admin reference create api",
  validations: ["Check admin", "Check parentId", "Check type", "Check name", "Check description"],
  body: {
    parentId: "string",
    type: "string",
    name: "string",
    sort: "number",
    description: "string",
  },
  response: "IReference",
}
