import { Router } from "express";
import { bannerCreateRouter } from "./create";
import { bannerDeleteRouter } from "./delete";
import { bannerGetRouter } from "./get";
import { bannerListRouter } from "./list";
import { bannerUpdateRouter } from "./update";

export const bannerRouter = Router();

bannerRouter.use(
  Router()
    .use(bannerCreateRouter)
    .use(bannerDeleteRouter)
    .use(bannerGetRouter)
    .use(bannerListRouter)
    .use(bannerUpdateRouter)
)