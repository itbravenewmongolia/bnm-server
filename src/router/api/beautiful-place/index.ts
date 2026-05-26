import { Router } from "express";
import { beautifulPlaceCreateRouter } from "./create";
import { beautifulPlaceDeleteRouter } from "./delete";
import { beautifulPlaceGetRouter } from "./get";
import { beautifulPlaceListRouter } from "./list";
import { beautifulPlaceUpdateRouter } from "./update";

export const beautifulPlaceRouter = Router();

beautifulPlaceRouter.use(
  Router()
    .use(beautifulPlaceCreateRouter)
    .use(beautifulPlaceDeleteRouter)
    .use(beautifulPlaceGetRouter)
    .use(beautifulPlaceListRouter)
    .use(beautifulPlaceUpdateRouter)
)