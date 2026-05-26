import Joi from "joi";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { Schema } from "mongoose";
import { validate } from "../../../middlewares/validate.middleware";
import { NextFunction, Router } from "express";
import { ObjectId } from "../../../helpers";
import { IInfoCategory, InfoCategory } from "../../../model/InfoCategory";
import { IImage, Image } from "../../../model/Image";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
const schema = Joi.object({
  name   : Joi.string().max(100).required(),
  parent : Joi.string().max(45).optional().allow(null, ""),
  image  : Joi.string().max(45).optional().allow(null, ""),
  images : Joi.array().items(Joi.string()).optional(),
  description  : Joi.string().optional().allow(null, ""),
  sort   : Joi.number().integer().required()
});

type IBody = {
  name: string;
  parent?: string | null;
  image?: string | null;
  description?: string | null;
  images?: string[];
  sort: number;
};
export const infoCategoryCreateRouter = Router().post("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const { name, parent: pid, image: iid, description, images, sort } = req.body as IBody;

  const categoryId = ObjectId();
  let parent;

  if (pid) {
    parent = await InfoCategory.findOne({ deletedAt: null, _id: ObjectId(pid) });
    if (!parent) {
      return next ( new NotfoundError("Эцэг ангилал олдсонгүй"))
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
  let parents: (IInfoCategory | Schema.Types.ObjectId)[] = [];
  if (parent) {
    await parent.set({
      children: [...parent.children, categoryId]
    }).save();

    parents = parent.parents ? [...parent.parents, parent._id] : [parent._id];
  }

  const category = await InfoCategory.create({
    _id      : categoryId,
    name     : name.trim(),
    image  : image,
    images : rawImages,
    parents,
    parent,
    children : [],
    sort,
    description
  });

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

export const apiInfoCategoryCreate: IApi = {
  uri: "/api/info-categories",
  method: "POST",
  body: {
    name: "string",
    parent: "string",
    image: "string",
    images: "array",
    sort: "number",
    description: "string",
  },
  response: "IInfoCategory",
  description: "Info category create api",
  validations: ["Check admin", "Check parent id", "Check image id"]
};
