import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { InfoCategory } from "../../../model/InfoCategory";
import { ObjectId } from "../../../helpers";
import { ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";

export const infoCategoryDeleteRouter = Router().delete("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const category = await InfoCategory.findOne({ deletedAt: null, _id: ObjectId(id) });
  if (!category) {
    return next(new ValidationError( "Ангилал олдсонгүй."));
  }

  if (category.children.length) {
    return next(new ValidationError( "Дэд ангилал агуулсан тул устгах боломжгүй."));
  }

  if (category.productCount) {
    return next(new ValidationError( "Бүтээгдэхүүнтэй ангилалыг устгах боломжгүй."));
  }

  if (category.parent) {
    await InfoCategory.updateOne({
      _id: category.parent
    }, {
      $pull: { children: category._id },
      $inc : { childCount: -1 }
    });
  }

  await category.set({
    deletedAt: new Date()
  }).save();

  res.json({ success: true });
});

export const apiInfoCategoryDelete: IApi = {
  uri: "/api/info-categories/:id",
  method: "DELETE",
  response: "boolean",
  description: "Info category delete api",
  validations: ["Check admin", "Check info category id"]
};
