import { Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { IImage, Image } from "../../../model/Image";
import { IApi } from "../../pub/documentation/get-apis";

export const imageListRouter = Router().get("/list", auth, async( req: Request, res: Response) => {
  const images = await Image.find();

  return res.status(200).json(images).end();
});

export const apiImageList: IApi = {
  uri: "/api/images/list",
  method: "GET",
  response: "IImage[]",
  description: "Admin image list api",
  validations: ["Check admin"]
}