import { NextFunction, Router } from "express";
import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { Wishlist } from "../../../model/Wishlist";
import { IApi } from "../../pub/documentation/get-apis";
import { BeautifulPlace } from "../../../model/BeautifulPlace";
import { ValidationError } from "../../../utils/error-handlers";
import { Merchant } from "../../../model/Merchant";
import { Tour } from "../../../model/Tour";

const schema = Joi.object({
  id: Joi.string().required(),
  type: Joi.string().valid("Accommodation", "Destinations", "Events", "Tours", "Commercial").required()
});

type IBody = {
  id?: string | null,
  type?: string | null,
}

export const wishlistAddRouter = Router().post("/", validate(schema), appAuth(true), async (req: Request, res: Response, next: NextFunction) => {
  const {
    id,
    type
  }: IBody = req.body;

  switch (type) {
    case "Accommodation":
    case "Destinations":
    case "Events": {
      const beautifulPlace = await BeautifulPlace.findById(id);
      if (!beautifulPlace) {
        return next(new ValidationError("Үзэсгэлэнт газар олдсонгүй."));
      }
      let wishlist = await Wishlist.findOne({
        user: req.user,
        beautifulPlace: beautifulPlace
      });
      if (wishlist) {
        await wishlist.deleteOne();
        const savesCount = await Wishlist.countDocuments({
          beautifulPlace: beautifulPlace
        });
        await beautifulPlace.set({
          savesCount: savesCount
        }).save();
        break;
      }
      wishlist = new Wishlist({
        user: req.user,
        beautifulPlace: beautifulPlace,
        type: type
      });
      await wishlist.save();
      const savesCount = await Wishlist.countDocuments({
        beautifulPlace: beautifulPlace
      });
      await beautifulPlace.set({
        savesCount: savesCount
      }).save();
      break;
    }
    case "Commercial": {
      const merchant = await Merchant.findById(id);
      if (!merchant) {
        return next(new ValidationError("Хөрөнгийн эзэмшигч олдсонгүй."));
      }
      let wishlist = await Wishlist.findOne({
        user: req.user,
        merchant: merchant
      });
      if (wishlist) {
        await wishlist.deleteOne();
        const savesCount = await Wishlist.countDocuments({
          merchant: merchant
        });
        await merchant.set({
          savesCount: savesCount
        }).save();
        break;
      }
      wishlist = new Wishlist({
        user: req.user,
        merchant: merchant,
        type: type
      });
      await wishlist.save();
      const savesCount = await Wishlist.countDocuments({
        merchant: merchant
      });
      await merchant.set({
        savesCount: savesCount
      }).save();
      break;
    }
    case "Tours": {
      const tour = await Tour.findById(id);
      if (!tour) {
        return next(new ValidationError("Аялал олдсонгүй."));
      }
      let wishlist = await Wishlist.findOne({
        user: req.user,
        tour: tour
      });
      if (wishlist) {
        await wishlist.deleteOne();
        const savesCount = await Wishlist.countDocuments({
          tour: tour
        });
        await tour.set({
          savesCount: savesCount
        }).save();
        break;
      }

      wishlist = new Wishlist({
        user: req.user,
        tour: tour,
        type: type
      });
      await wishlist.save();
      const savesCount = await Wishlist.countDocuments({
        tour: tour
      });
      await tour.set({
        savesCount: savesCount
      }).save();
      break;
    }
    default:
      break;
  }

  res.status(200).json({
    success: true
  });
})

export const appWishlistAdd: IApi = {
  uri: "/app/wishlists",
  method: "POST",
  body: {
    property: "string",
  },
  response: {
    success: "string",
  },
  description: "App user wishlist add and remove",
  validations: ["Check user"]
}