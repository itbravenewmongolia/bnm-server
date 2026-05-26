import { Router } from "express";
import { Request, Response } from "../../../middlewares/admin-auth";
import { BANNER_TYPES, IMAGE_SIZES, permissionGroups, permissions, referenceTypes } from "../../../constant";
import { TOURS_TYPES } from "../../../constant/TOURS_TYPES";

export const generalInitRouter = Router().get("/init", async (req: Request, res: Response) => {
  res.json({
    referenceTypes: referenceTypes,
    imageSize: Object.values(IMAGE_SIZES),
    bannerType: Object.values(BANNER_TYPES),
    permissions         : permissions,
    permissionGroups    : permissionGroups,
    tourTypes: Object.values(TOURS_TYPES),
  });
});