import { Router } from "express";
import { documentationGetApisRouter } from "./get-apis";
import { documentationGetModelsRouter } from "./get-models";

export const documentationRouter = Router();

documentationRouter.use(
  Router()
    .use(documentationGetApisRouter)
    .use(documentationGetModelsRouter)
)