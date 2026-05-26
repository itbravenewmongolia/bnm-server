import { Router } from "express";
import { beautifulPlaceGetRouter } from "./get";
import { beautifulPlaceListRouter } from "./list";

export const beautifulPlaceRouter = Router();

beautifulPlaceRouter.use(
  Router()
    .use(beautifulPlaceGetRouter)
    .use(beautifulPlaceListRouter)
)