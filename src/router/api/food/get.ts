import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { QueryOptions } from "mongoose";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Food } from "../../../model/Food";

export const foodGetRouter = Router().get("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id: string = req.params.id;
  
  const filters: QueryOptions = {
    _id      : id,
    deletedAt: null
  };

  const food = await Food.findOne(filters)
    .populate([{
      path : "images",
      model: "Image",
    }, {
      path : "mainImage",
      model: "Image"
    }, {
      path: "video",
      model: "Video"
    }])
    .lean();

  if (!food) {
    return next(new NotfoundError("Таны оруулсан мэдээлэл олдсонгүй."));
  }

  res.status(200).json(food);
})

export const apiFoodGet: IApi = {
  uri: "/api/foods/:id",
  method: "GET",
  response: "IFood",
  description: "Admin feature get api",
  validations: ["Check admin", "Check feature"]
}