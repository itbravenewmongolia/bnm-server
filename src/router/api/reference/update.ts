import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { NotfoundError, ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { IReference, Reference } from "../../../model/Reference";
import Joi from "joi";

const schema = Joi.object({
  parentId: Joi.string().max(45).optional(),
  type: Joi.string().max(100).required(),
  name: Joi.string().max(100).required(),
  sort: Joi.number().required(),
  description: Joi.string().max(500).required(),
});
type IBody = {
  parentId: string;
  type: string;
  name: string;
  sort: number;
  description: string;
};
export const referenceUpdateRouter = Router().put("/:id", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const {
    parentId,
    type,
    name,
    sort,
    description
  } = req.body as IBody;

  const id = req.params.id;

  try {
    const reference = await Reference.findById(id);
    if (!reference) {
      return next(new ValidationError("Лавлах олдсонгүй"))
    }

    let parent: IReference | null = null;
    if (parentId) {
      parent = await Reference.findById(parentId);
      if (!parent) {
        return next(new ValidationError("Лавлах олдсонгүй"))
      }
    }
    reference.set({
      parent: parent,
      type,
      name,
      description,
      sort,
    });
    await reference.save();
    res.status(200).json(reference);

  } catch (err) {
    console.log("err", err)
    return next(new ValidationError("Invalid request"))
  }
})

export const apiReferenceUpdate: IApi = {
  uri: "/api/references/:id",
  method: "PUT",
  body: {
    parentId: "string",
    type: "string",
    name: "string",
    sort: "number",
    description: "string",
  },
  description: "Admin reference update api",
  validations: ["Check admin"],
  response: "IReference",
}
