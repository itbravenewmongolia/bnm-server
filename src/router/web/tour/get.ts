import { NextFunction, Router } from "express";
import { Request, Response } from "../../../middlewares/user-auth";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { ObjectId } from "../../../helpers";
import { Tour } from "../../../model/Tour";

export const tourGetRouter = Router().get("/:id([0-9a-fA-F]{24})", async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const tour = await Tour.aggregate([
    {
      $match: {
        _id: ObjectId(id),
        deletedAt: null
      }
    },
    {
      $lookup: {
        from: "images",
        localField: "mainImage",
        foreignField: "_id",
        as: "mainImage"
      }
    },
    {
      $lookup: {
        from: "images",
        localField: "profile",
        foreignField: "_id",
        as: "profile"
      }
    },
    { $unwind: { path: "$mainImage", preserveNullAndEmptyArrays: true } },
    { $unwind: { path: "$profile", preserveNullAndEmptyArrays: true } },
    {
      $lookup: {
        from: "images",
        localField: "images",
        foreignField: "_id",
        as: "images"
      }
    },
    { $addFields: { _tourDaysOrder: "$tourDays" } },
    {
      $lookup: {
        from: "tourdays",
        localField: "tourDays",
        foreignField: "_id",
        as: "tourDays",
        pipeline: [
          {
            $lookup: {
              from: "beautifulplaces",
              localField: "beautifulPlaces",
              foreignField: "_id",
              as: "beautifulPlaces",
              pipeline: [
                {
                  $lookup: {
                    from: "features",
                    localField: "_id",
                    foreignField: "beautifulPlace",
                    as: "features",
                    pipeline: [
                      { $addFields: { _imagesOrder: "$images" } },  // эх дарааллыг хадгална
                      {
                        $lookup: {
                          from: "images",
                          localField: "images",
                          foreignField: "_id",
                          as: "images"
                        }
                      },
                      {
                        $addFields: {
                          images: {
                            $slice: [
                              {
                                $map: {
                                  input: "$_imagesOrder",  // эх ObjectId дарааллаар явна
                                  as: "id",
                                  in: {
                                    $arrayElemAt: [
                                      "$images",
                                      { $indexOfArray: ["$images._id", "$$id"] }
                                    ]
                                  }
                                }
                              },
                              4  // эхний 4
                            ]
                          }
                        }
                      },
                      { $unset: "_imagesOrder" }
                    ]
                  }
                },
                { $addFields: { _imagesOrder: "$images" } },
                {
                  $lookup: {
                    from: "images",
                    localField: "images",
                    foreignField: "_id",
                    as: "images"
                  }
                },
                {
                  $addFields: {
                    images: {
                      $slice: [
                        {
                          $map: {
                            input: "$_imagesOrder",
                            as: "id",
                            in: {
                              $arrayElemAt: [
                                "$images",
                                { $indexOfArray: ["$images._id", "$$id"] }
                              ]
                            }
                          }
                        },
                        4
                      ]
                    }
                  }
                },
                { $unset: "_imagesOrder" },
                { $unwind: { path: "$mainImage", preserveNullAndEmptyArrays: true } }
              ]
            }
          },
          {
            $lookup: {
              from: "touractivities",
              localField: "tourActivities",
              foreignField: "_id",
              as: "tourActivities"
            }
          }
        ]
      }
    },
    {
      $addFields: {
        tourDays: {
          $map: {
            input: "$_tourDaysOrder",
            as: "dayId",
            in: {
              $let: {
                vars: {
                  found: {
                    $filter: {
                      input: "$tourDays",
                      as: "d",
                      cond: { $eq: ["$$d._id", "$$dayId"] }
                    }
                  }
                },
                in: { $arrayElemAt: ["$$found", 0] }
              }
            }
          }
        }
      }
    },
    { $project: { _tourDaysOrder: 0 } },
    {
      $lookup: {
        from: "tourpackages",
        localField: "tourPackageInclusions",
        foreignField: "_id",
        as: "tourPackageInclusions",
      }
    },
    {
      $lookup: {
        from: "tourpackages",
        localField: "tourPackageExclusions",
        foreignField: "_id",
        as: "tourPackageExclusions"
      }
    },
    { $addFields: { _packagesOrder: "$packages" } },
    {
      $lookup: {
        from: "tourpricingoverviews",
        localField: "packages",
        foreignField: "_id",
        as: "packages",
        pipeline: [
          {
            $lookup: {
              from: "images",
              localField: "mainImage",
              foreignField: "_id",
              as: "mainImage"
            }
          },
          {
            $lookup: {
              from: "references",
              localField: "type",
              foreignField: "_id",
              as: "type"
            }
          }
        ]
      }
    },
    {
      $addFields: {
        packages: {
          $map: {
            input: "$_packagesOrder",
            as: "pkgId",
            in: {
              $let: {
                vars: {
                  found: {
                    $filter: {
                      input: "$packages",
                      as: "p",
                      cond: { $eq: ["$$p._id", "$$pkgId"] }
                    }
                  }
                },
                in: { $arrayElemAt: ["$$found", 0] }
              }
            }
          }
        }
      }
    },
    { $project: { _packagesOrder: 0 } }
  ]);

  const result = tour.length > 0 ? tour[0] : null;

  if (!result) {
    return next(new NotfoundError("Олдсонгүй."));
  }

  res.json(result);
});

export const apiTourGet: IApi = {
  uri: "/web/tour/:id",
  method: "GET",
  response: "ITour",
  description: "Tour get api",
  validations: ["Check admin"]
};
