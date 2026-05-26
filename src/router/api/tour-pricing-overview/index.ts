import { Router } from "express";
import { tourPricingOverviewCreateRouter } from "./create";
import { tourPricingOverviewGetRouter } from "./get";
import { tourPricingOverviewListRouter } from "./list";
import { tourPricingOverviewDeleteRouter } from "./remove";
import { tourPricingOverviewUpdateRouter } from "./update";

export const tourPricingOverviewRouter = Router();

tourPricingOverviewRouter.use(
  Router()
    .use(tourPricingOverviewCreateRouter)
    .use(tourPricingOverviewGetRouter)
    .use(tourPricingOverviewDeleteRouter)
    .use(tourPricingOverviewUpdateRouter)
    .use(tourPricingOverviewListRouter)
)