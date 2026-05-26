import { NextFunction, Router } from "express";
import { Request, Response } from "../../../middlewares/user-auth";
import { InfoCategory } from "../../../model/InfoCategory";
import { IApi } from "../../pub/documentation/get-apis";

export const infoCategorySelectRouter = Router().get("/select", async (req: Request, res: Response, next: NextFunction) => {
  console.log("aaaaa------>")
  const rows = await InfoCategory.find({ deletedAt: null })
    .populate([
      {
        path: "image",
        model: "Image",
      },
    ])
    .sort({
      sort: 1,
    });

  res.json(rows);
});

export const webInfoCategorySelect: IApi = {
  uri: "/web/info-categories/select",
  method: "GET",
  response: "IInfoCategory[]",
  description: "Info category select api",
  validations: ["Check user"]
};