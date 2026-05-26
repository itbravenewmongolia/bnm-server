import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { QueryOptions } from "mongoose";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Info } from "../../../model/Info";

export const infoDeleteRouter = Router().delete("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id: string = req.params.id;
  
  const filters: QueryOptions = {
    _id      : id,
    deletedAt: null
  };

  const info = await Info.findOne(filters);
  
  if (!info) {
    return next(new NotfoundError("Таны оруулсан мэдээлэл олдсонгүй."));
  }

  await info.deleteOne();

  res.status(200).json({
    success: true
  });
})

export const apiInfoDelete: IApi = {
  uri: "/api/infos/:id",
  method: "DELETE",
  response: {
    success: "true"
  },
  description: "Admin info delete api",
  validations: ["Check admin", "Check info"]
}