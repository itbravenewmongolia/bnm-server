import { Router } from "express";
import { tourBookV2Router } from "./book";

export const tourV2Router = Router();

tourV2Router.use(
  Router()
    .use(tourBookV2Router)
);
