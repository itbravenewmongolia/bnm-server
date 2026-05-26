import { NextFunction, Router } from "express";
import Joi from "joi";
import { ObjectId } from "../../../helpers";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { IImage, Image } from "../../../model/Image";
import { TourActivities } from "../../../model/TourActivities";
import { NotfoundError, ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  name       : Joi.string().max(100).required(),
  icon       : Joi.string().optional().allow(null, ""),
  mainImage  : Joi.string().optional().allow(null, ""),
  description: Joi.string().optional().allow(null, ""),
  sort       : Joi.number().integer().optional().allow(null)
});

type IBody = {
  name: string;
  icon?: string | null;
  mainImage?: string | null;
  description?: string | null;
  sort?: number;
};

export const tourActivitiesUpdateRouter = Router().put("/:id", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;
  const { name, mainImage: iid, description, icon, sort } = req.body as IBody;

  let tourActivities = await TourActivities.findOne({ deletedAt: null, _id: ObjectId(id) });
  if (!tourActivities) {
    return next(new ValidationError("Ангилал олдсонгүй."));
  }

  let image: IImage | null = null;
  if (iid) {
    image = await Image.findById(iid);
    if (!image) {
      return next(new NotfoundError("Зураг олдсонгүй!.")); 
    }
  }

  tourActivities = await tourActivities.set({
    name       : name,
    icon       : icon,
    mainImage  : image,
    sort       : sort,
    description: description
  }).save();

  res.json(tourActivities);
});

export const apiTourActivitiesUpdate: IApi = {
  uri: "/api/tour-activities/:id",
  method: "PUT",
  body: {
    name: "string",
    mainImage: "string",
    icon: "string",
    description: "string",
    sort: "number",
  },
  response: "ITourActivities",
  description: "tour activities update api",
  validations: ["Check admin", "check id"]
};