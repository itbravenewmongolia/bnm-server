import { NextFunction, Router } from "express";
import Joi from "joi";
import { ObjectId } from "../../../helpers";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { IImage, Image } from "../../../model/Image";
import { NotfoundError, ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Tour } from "../../../model/Tour";
import { TOURS_TYPES } from "../../../constant/TOURS_TYPES";
import { BeautifulPlace } from "../../../model/BeautifulPlace";
import { TourDay } from "../../../model/TourDay";
import { ITourTag, TourTag } from "../../../model/TourTag";
import { TourVehicle } from "../../../model/TourVehicle";
import { TourPackage } from "../../../model/TourPackage";
import { TourPricingOverview } from "../../../model/TourPricingOverview";

const schema = Joi.object({
  tourTags: Joi.array().items(
    Joi.string().optional().allow(null, "")
  ).optional().allow(null),
  name: Joi.string().max(100).required(),
  description: Joi.string().optional().allow(null, ""),
  images: Joi.array().items(
    Joi.string().optional().allow(null, "")
  ).optional().allow(null),
  mainImage: Joi.string().optional().allow(null, ""),
  profile: Joi.string().optional().allow(null, ""),
  duration: Joi.string().optional().allow(null, ""),
  date: Joi.string().optional().allow(null, ""),
  videoLink: Joi.string().optional().allow(null, ""),
  tourDays: Joi.array().items(
    Joi.string().optional().allow(null, "")
  ).optional().allow(null),
  tourVehicles: Joi.array().items(
    Joi.string().optional().allow(null, "")
  ).optional().allow(null),
  pricingOverview: Joi.string().optional().allow(null, ""),
  packages: Joi.array().items(
    Joi.string().optional().allow(null, "")
  ).optional().allow(null),
  tourPackageInclusions: Joi.array().items(
    Joi.string().optional().allow(null, "")
  ).optional().allow(null),
  tourPackageExclusions: Joi.array().items(
    Joi.string().optional().allow(null, "")
  ).optional().allow(null),
  isActive: Joi.boolean().optional().allow(null, ""),
  type: Joi.string().valid(...Object.keys(TOURS_TYPES)).optional().allow(null, ""),
});

type IBody = {
  tourTags?: string[];
  name: string;
  description?: string;
  images?: string[];
  mainImage?: string;
  profile?: string;
  duration?: string;
  date?: string;
  videoLink?: string;
  tourDays?: string[];
  tourVehicles?: string[];
  pricingOverview?: string;
  packages?: string[];
  tourPackageInclusions?: string[];
  tourPackageExclusions?: string[];
  isActive?: boolean;
  type?: string;
};

const normalizeIds = (ids?: string[] | null) => (
  Array.isArray(ids)
    ? ids.filter((id): id is string => id != null && id !== "")
    : []
);

const syncBeautifulPlaces = async (tourId: string, beautifulPlaceIds: string[]) => {
  await BeautifulPlace.updateMany(
    { "tours.tour": ObjectId(tourId) },
    { $pull: { tours: { tour: ObjectId(tourId) } } }
  );

  if (!beautifulPlaceIds.length) {
    return;
  }

  await BeautifulPlace.updateMany(
    { _id: { $in: beautifulPlaceIds.map((id) => ObjectId(id)) } },
    [
      {
        $set: {
          __newSort: {
            $cond: {
              if: { $gt: [{ $size: { $ifNull: ["$tours", []] } }, 0] },
              then: { $add: [{ $max: "$tours.sort" }, 1] },
              else: 0
            }
          }
        }
      },
      {
        $set: {
          tours: {
            $concatArrays: [
              { $ifNull: ["$tours", []] },
              [{ tour: ObjectId(tourId), sort: "$__newSort" }]
            ]
          }
        }
      },
      { $unset: "__newSort" }
    ]
  );
};

export const tourUpdateRouter = Router().put("/:id", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;
  const {
    tourTags: tagsId,
    name,
    description,
    images,
    mainImage: iid,
    profile: pid,
    duration,
    date,
    videoLink,
    tourDays,
    tourVehicles,
    pricingOverview,
    packages,
    tourPackageInclusions,
    tourPackageExclusions,
    isActive,
    type
  } = req.body as IBody;

  let tour = await Tour.findOne({ deletedAt: null, _id: ObjectId(id) });
  if (!tour) {
    return next(new ValidationError("ÐÐ½Ð³Ð¸Ð»Ð°Ð» Ð¾Ð»Ð´ÑÐ¾Ð½Ð³Ò¯Ð¹."));
  }

  const imageIds = normalizeIds(images);
  const tagIds = normalizeIds(tagsId);
  const tourDayIds = normalizeIds(tourDays);
  const tourVehicleIds = normalizeIds(tourVehicles);
  const packageIds = normalizeIds(packages);
  const inclusionIds = normalizeIds(tourPackageInclusions);
  const exclusionIds = normalizeIds(tourPackageExclusions);
  const uniqueBeautifulPlaceIds = new Set<string>();

  if (imageIds.length) {
    const dbImages = await Image.find({ _id: { $in: imageIds.map((imageId) => ObjectId(imageId)) }, deletedAt: null });
    if (dbImages.length !== imageIds.length) {
      return next(new ValidationError("Зураг олдсонгүй."));
    }
  }

  let image: IImage | null | undefined;
  if (iid !== undefined) {
    if (iid) {
      image = await Image.findOne({ _id: ObjectId(iid), deletedAt: null });
      if (!image) {
        return next(new NotfoundError("Ð—ÑƒÑ€Ð°Ð³ Ð¾Ð»Ð´ÑÐ¾Ð½Ð³Ò¯Ð¹!."));
      }
    } else {
      image = null;
    }
  }

  let profile: IImage | null | undefined;
  if (pid !== undefined) {
    if (pid) {
      profile = await Image.findOne({ _id: ObjectId(pid), deletedAt: null });
      if (!profile) {
        return next(new NotfoundError("ÐŸÑ€Ð¾Ñ„Ð°Ð¹Ð» Ð·ÑƒÑ€Ð°Ð³ Ð¾Ð»Ð´ÑÐ¾Ð½Ð³Ò¯Ð¹!."));
      }
    } else {
      profile = null;
    }
  }

  // let tourTags: ITourTag[] = [];
  // if (tagsId !== undefined && tagIds.length) {
  //   tourTags = await TourTag.find({
  //     _id: { $in: tagIds.map((tagId) => ObjectId(tagId)) },
  //     deletedAt: null
  //   });
  //   if (tourTags.length !== tagIds.length) {
  //     return next(new ValidationError("Ð¢Ð°Ð³ Ð¾Ð»Ð´ÑÐ¾Ð½Ð³Ò¯Ð¹.!"));
  //   }
  // }

  if (tourVehicleIds.length) {
    const vehicles = await TourVehicle.find({ _id: { $in: tourVehicleIds.map((tourVehicleId) => ObjectId(tourVehicleId)) }, deletedAt: null });
    if (vehicles.length !== tourVehicleIds.length) {
      return next(new ValidationError("Tour vehicle олдсонгүй."));
    }
  }

  if (packageIds.length) {
    const pricingOverviews = await TourPricingOverview.find({ _id: { $in: packageIds.map((packageId) => ObjectId(packageId)) }, deletedAt: null });
    if (pricingOverviews.length !== packageIds.length) {
      return next(new ValidationError("Tour pricing overview олдсонгүй."));
    }
  }

  if (inclusionIds.length) {
    const inclusions = await TourPackage.find({ _id: { $in: inclusionIds.map((inclusionId) => ObjectId(inclusionId)) }, deletedAt: null });
    if (inclusions.length !== inclusionIds.length) {
      return next(new ValidationError("Tour package inclusion олдсонгүй."));
    }
  }

  if (exclusionIds.length) {
    const exclusions = await TourPackage.find({ _id: { $in: exclusionIds.map((exclusionId) => ObjectId(exclusionId)) }, deletedAt: null });
    if (exclusions.length !== exclusionIds.length) {
      return next(new ValidationError("Tour package exclusion олдсонгүй."));
    }
  }

  if (tourDays !== undefined) {
    for (const tourDayId of tourDayIds) {
      const tourDay = await TourDay.findById(tourDayId);
      if (!tourDay) {
        return next(new ValidationError("Tour day notfound manlai!"));
      }
      if (Array.isArray(tourDay.beautifulPlaces)) {
        for (const beautifulPlaceId of tourDay.beautifulPlaces) {
          if (beautifulPlaceId) {
            uniqueBeautifulPlaceIds.add(String(beautifulPlaceId));
          }
        }
      }
    }
  }

  const updatePayload: Record<string, unknown> = {
    name,
    description,
    duration,
    date,
    videoLink,
    pricingOverview,
    isActive,
    type,
    updatedBy: req.admin?._id
  };

  if (tagsId !== undefined) {
    updatePayload.tourTags = tagIds.map((tagId) => ObjectId(tagId));
  }

  if (images !== undefined) {
    updatePayload.images = imageIds.map((imageId) => ObjectId(imageId));
  }

  if (iid !== undefined) {
    updatePayload.mainImage = image ? image._id : null;
  }

  if (pid !== undefined) {
    updatePayload.profile = profile ? profile._id : null;
  }

  if (tourDays !== undefined) {
    updatePayload.tourDays = tourDayIds.map((tourDayId) => ObjectId(tourDayId));
  }

  if (tourVehicles !== undefined) {
    updatePayload.tourVehicles = tourVehicleIds.map((tourVehicleId) => ObjectId(tourVehicleId));
  }

  if (packages !== undefined) {
    updatePayload.packages = packageIds.map((packageId) => ObjectId(packageId));
  }

  if (tourPackageInclusions !== undefined) {
    updatePayload.tourPackageInclusions = inclusionIds.map((inclusionId) => ObjectId(inclusionId));
  }

  if (tourPackageExclusions !== undefined) {
    updatePayload.tourPackageExclusions = exclusionIds.map((exclusionId) => ObjectId(exclusionId));
  }

  tour = await tour.set(updatePayload).save();

  if (tourDays !== undefined) {
    await syncBeautifulPlaces(String(tour._id), [...uniqueBeautifulPlaceIds]);
  }

  res.json(tour);
});

export const apiTourUpdate: IApi = {
  uri: "/api/tour/:id",
  method: "PUT",
  body: {
    tourTags: "string[]",
    name: "string",
    description: "string",
    images: "string[]",
    mainImage: "string",
    duration: "string",
    date: "string",
    videoLink: "string[]",
    tourDays: "string[]",
    tourVehicles: "string[]",
    tourPackageInclusions: "string[]",
    tourPackageExclusions: "string[]",
    pricingOverview: "string",
    packages: "string[]",
    isActive: "string",
    type: "string"
  },
  response: "ITour",
  description: "tour activities update api",
  validations: ["Check admin", "check id"]
};
