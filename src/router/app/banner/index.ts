import { Router } from "express";
import { bannerGetRouter } from "./get";
import { bannerListRouter } from "./list";

export const bannerRouter = Router();

bannerRouter.use(
  Router()
    .use(bannerGetRouter)
    .use(bannerListRouter)
)