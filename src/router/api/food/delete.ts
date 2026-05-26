import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { QueryOptions } from "mongoose";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Food } from "../../../model/Food";

export const foodDeleteRouter = Router().delete("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id: string = req.params.id;
  
  const filters: QueryOptions = {
    _id      : id,
    deletedAt: null
  };

  const food = await Food.findOne(filters);
  
  if (!food) {
    return next(new NotfoundError("Таны оруулсан мэдээлэл олдсонгүй."));
  }

  await food.deleteOne();

  res.status(200).json({
    success: true
  });
})

export const apiFoodDelete: IApi = {
  uri: "/api/foods/:id",
  method: "DELETE",
  response: {
    success: "true"
  },
  description: "Admin food delete api",
  validations: ["Check admin", "Check feature"]
}