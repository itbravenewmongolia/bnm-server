import { Router } from "express";
import { Request, Response } from "../../../middlewares/user-auth";
import { BANNER_TYPES, IMAGE_SIZES, permissionGroups, permissions, referenceTypes } from "../../../constant";
import { COUNTRY } from "../../../constant/COUNTRY";

export const generalInitRouter = Router().get("/init", async (req: Request, res: Response) => {
  res.json({
    referenceTypes: referenceTypes,
    imageSize: Object.values(IMAGE_SIZES),
    bannerType: Object.values(BANNER_TYPES),
    permissions: permissions,
    permissionGroups: permissionGroups,
    country: Object.values(COUNTRY)
  });
});