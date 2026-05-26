import Joi from "joi";
import { Request, Response } from "../../../middlewares/admin-auth";
import { Schema } from "mongoose";
import { NextFunction, Router } from "express";
import { auth } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { IInfoCategory, InfoCategory } from "../../../model/InfoCategory";
import { ObjectId } from "../../../helpers";
import { NotfoundError, ValidationError } from "../../../utils/error-handlers";
import { IImage, Image } from "../../../model/Image";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  name   : Joi.string().max(100).required(),
  parent : Joi.string().optional().allow(null, ""),
  image   : Joi.string().optional().allow(null, ""),
  images : Joi.array().items(Joi.string()).optional(),
  description  : Joi.string().optional().allow(null, ""),
  sort   : Joi.number().integer().required()
});

type IBody = {
  name: string;
  parent?: string | null;
  image?: string | null;
  images?: string[];
  description?: string | null;
  sort: number;
};

export const infoCategoryUpdateRouter = Router().put("/:id", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;
  const { name, parent: pid, image: iid, description, images, sort } = req.body as IBody;

  let category = await InfoCategory.findOne({ deletedAt: null, _id: ObjectId(id) });
  if (!category) {
    return next(new ValidationError("Ангилал олдсонгүй."));
  }

  let parent;
  if (pid) {
    parent = await InfoCategory.findOne({ deletedAt: null, _id: ObjectId(pid) });
    if (!parent) {
      return next(new ValidationError("Эцэг ангилал олдсонгүй."));
    }
  }

  let image: IImage | null = null;
  if (iid) {
    image = await Image.findById(iid);
    if (!image) {
      return next(new NotfoundError("Зураг олдсонгүй!.")); 
    }
  }
  let rawImages: IImage[] = [];
  if (images && images.length > 0) {
    rawImages = await Image.find({ _id: { $in: images } });
    if (rawImages.length !== images.length) {
      return next(new NotfoundError("Зураг олдсонгүй."));
    }
  }
  const oldParent = category.parent;

  let parents: (IInfoCategory | Schema.Types.ObjectId)[] = [];
  if (parent) {
    if (oldParent.toString() !== parent._id.toString()) {
      await InfoCategory.updateOne({
        _id: category.parent
      }, {
        $pull: { children: category._id },
        $inc : { childCount: -1 }
      });
    }
    await parent.set({
      children: [...parent.children, category._id]
    }).save();

    parents = parent.parents ? [...parent.parents, parent._id] : [parent._id];
  }

  category = await category.set({
    name   : name,
    parents: parents,
    image  : image,
    images : rawImages,
    sort   : sort,
    description: description
  }).save();

  const resCategory = await InfoCategory.findOne({ deletedAt: null, _id: category })
    .populate([{
      path : "parents",
      model: "InfoCategory"
    }, {
      path : "parent",
      model: "InfoCategory"
    }, {
      path : "children",
      model: "InfoCategory"
    }]);

  res.json(resCategory);
});

export const apiInfoCategoryUpdate: IApi = {
  uri: "/api/info-categories/:id",
  method: "PUT",
  body: {
    name: "string",
    parent: "string",
    image: "string",
    images: "array",
    description: "string",
    sort: "number",
  },
  response: "IInfoCategory",
  description: "Info category update api",
  validations: ["Check admin", "Check info category id"]
};