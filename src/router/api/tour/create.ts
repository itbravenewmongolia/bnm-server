import { NextFunction, Router } from "express";
import Joi from "joi";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { ValidationError } from "../../../utils/error-handlers";
import { BeautifulPlace } from "../../../model/BeautifulPlace";
import { TOURS_TYPES } from "../../../constant/TOURS_TYPES";
import { IApi } from "../../pub/documentation/get-apis";
import { ITour, Tour } from "../../../model/Tour";
import { TourDay } from "../../../model/TourDay";
import { ObjectId } from "../../../helpers";
import { ITourTag, TourTag } from "../../../model/TourTag";
import { Image } from "../../../model/Image";
import { TourVehicle } from "../../../model/TourVehicle";
import { TourPackage } from "../../../model/TourPackage";
import { TourPricingOverview } from "../../../model/TourPricingOverview";

const schema = Joi.object({
  parent: Joi.string().optional().allow(null, ""),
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
  parent?: string;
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

export const tourCreateRouter = Router().post("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    parent: pid,
    tourTags: tagsId,
    name,
    description,
    images,
    mainImage,
    profile,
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

  const imageIds = normalizeIds(images);
  const tagIds = normalizeIds(tagsId);
  const tourDayIds = normalizeIds(tourDays);
  const tourVehicleIds = normalizeIds(tourVehicles);
  const packageIds = normalizeIds(packages);
  const inclusionIds = normalizeIds(tourPackageInclusions);
  const exclusionIds = normalizeIds(tourPackageExclusions);
  const uniqueBeautifulPlaceIds = new Set<string>();

  if (imageIds.length) {
    const dbImages = await Image.find({ _id: { $in: imageIds.map((id) => ObjectId(id)) }, deletedAt: null });
    if (dbImages.length !== imageIds.length) {
      return next(new ValidationError("Зураг олдсонгүй."));
    }
  }

  if (mainImage) {
    const image = await Image.findOne({ _id: ObjectId(mainImage), deletedAt: null });
    if (!image) {
      return next(new ValidationError("Үндсэн зураг олдсонгүй."));
    }
  }

  if (profile) {
    const profileImage = await Image.findOne({ _id: ObjectId(profile), deletedAt: null });
    if (!profileImage) {
      return next(new ValidationError("Профайл зураг олдсонгүй."));
    }
  }

  if (tourVehicleIds.length) {
    const vehicles = await TourVehicle.find({ _id: { $in: tourVehicleIds.map((id) => ObjectId(id)) }, deletedAt: null });
    if (vehicles.length !== tourVehicleIds.length) {
      return next(new ValidationError("Tour vehicle олдсонгүй."));
    }
  }

  if (packageIds.length) {
    const pricingOverviews = await TourPricingOverview.find({ _id: { $in: packageIds.map((id) => ObjectId(id)) }, deletedAt: null });
    if (pricingOverviews.length !== packageIds.length) {
      return next(new ValidationError("Tour pricing overview олдсонгүй."));
    }
  }

  if (inclusionIds.length) {
    const inclusions = await TourPackage.find({ _id: { $in: inclusionIds.map((id) => ObjectId(id)) }, deletedAt: null });
    if (inclusions.length !== inclusionIds.length) {
      return next(new ValidationError("Tour package inclusion олдсонгүй."));
    }
  }

  if (exclusionIds.length) {
    const exclusions = await TourPackage.find({ _id: { $in: exclusionIds.map((id) => ObjectId(id)) }, deletedAt: null });
    if (exclusions.length !== exclusionIds.length) {
      return next(new ValidationError("Tour package exclusion олдсонгүй."));
    }
  }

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

  // let tourTags: ITourTag[] = [];
  // if (tagIds.length) {
  //   tourTags = await TourTag.find({
  //     _id: { $in: tagIds.map((id) => ObjectId(id)) },
  //     deletedAt: null
  //   });
  //   if (tourTags.length !== tagIds.length) {
  //     return next(new ValidationError("Ð¢Ð°Ð³ Ð¾Ð»Ð´ÑÐ¾Ð½Ð³Ò¯Ð¹.!"));
  //   }
  // }

  let parent: ITour | null = null;
  if (pid) {
    parent = await Tour.findById(pid);
    if (!parent) {
      return next(new ValidationError("Ð­Ñ†ÑÐ³ Ð°ÑÐ»Ð°Ð» Ð¾Ð»Ð´ÑÐ¾Ð½Ð³Ò¯Ð¹.!"));
    }
  }

  const tour = await Tour.create({
    parent,
    tourTags: tagIds.map((id) => ObjectId(id)),
    name,
    description,
    images: imageIds.map((id) => ObjectId(id)),
    mainImage: mainImage ? ObjectId(mainImage) : null,
    profile: profile ? ObjectId(profile) : null,
    duration,
    date,
    videoLink,
    tourDays: tourDayIds.map((id) => ObjectId(id)),
    tourVehicles: tourVehicleIds.map((id) => ObjectId(id)),
    pricingOverview,
    packages: packageIds.map((id) => ObjectId(id)),
    tourPackageInclusions: inclusionIds.map((id) => ObjectId(id)),
    tourPackageExclusions: exclusionIds.map((id) => ObjectId(id)),
    isActive,
    type,
    createdBy: req.admin?._id,
    updatedBy: req.admin?._id
  });

  await syncBeautifulPlaces(String(tour._id), [...uniqueBeautifulPlaceIds]);

  res.json(tour);
});

export const apiTourCreate: IApi = {
  uri: "/api/tour",
  method: "POST",
  body: {
    parent: "string",
    tourTags: "string[]",
    name: "string",
    description: "string",
    images: "string[]",
    mainImage: "string",
    profile: "string",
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
  description: "Tour create api",
  validations: ["Check admin", "check image id"]
};
