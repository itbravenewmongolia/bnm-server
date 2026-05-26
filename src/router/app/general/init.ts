import { Router } from "express";
import { Request, Response } from "../../../middlewares/user-auth";
import { permissionGroups, permissions, referenceTypes } from "../../../constant";
import { COUNTRY } from "../../../constant/COUNTRY";

export const generalInitRouter = Router().get("/init", async (req: Request, res: Response) => {
  res.json({
    referenceTypes: referenceTypes,
    permissions: permissions,
    permissionGroups: permissionGroups,
    country: Object.values(COUNTRY)
  });
});