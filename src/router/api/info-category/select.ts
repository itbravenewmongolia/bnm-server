import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { InfoCategory } from "../../../model/InfoCategory";
import { IApi } from "../../pub/documentation/get-apis";
export const infoCategorySelectRouter = Router().get("/select", auth, async (req: Request, res: Response, next: NextFunction) => {
  const rows = await InfoCategory.find({deletedAt: null})
    .populate([
      {
        path : "image",
        model: "Image",
      },
    ])
    .sort({
      sort: 1,
    });

  res.json(rows);
});

export const apiInfoCategorySelect: IApi = {
  uri: "/api/info-categories/select",
  method: "GET",
  response: "IInfoCategory[]",
  description: "Info category select api",
  validations: ["Check admin"]  
};
