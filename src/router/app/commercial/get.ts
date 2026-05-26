import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { QueryOptions } from "mongoose";
import { IApi } from "../../pub/documentation/get-apis";
import { Commercial } from "../../../model/Commercial";

export const commercialGetRouter = Router().get("/:id", appAuth(false), async (req: Request, res: Response, next: NextFunction) => {
  const id: string = req.params.id;

  const filters: QueryOptions = {
    _id: id,
    deletedAt: null
  };

  const commercial = await Commercial.findOne(filters)
    .populate([{
      path: "mainImage",
      model: "Image"
    },
    {
      path: "type",
      model: "Reference"
    }])
    .lean();

  res.status(200).json(commercial);
})

export const webCommercialGet: IApi = {
  uri: "/api/commercials/:id",
  method: "GET",
  response: {
    commercial: "ICommercial",
  },
  description: "Admin commercial get api",
  validations: ["Check admin", "Check commercial id"]
}