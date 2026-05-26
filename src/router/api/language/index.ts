import { Router } from "express";
import { languageListRouter } from "./list";
import { languageImportRouter } from "./import";

export const languageRouter = Router();

languageRouter.use(
  Router()
    .use(languageListRouter)
    .use(languageImportRouter)
)