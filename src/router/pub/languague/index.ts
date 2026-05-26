import { Router } from "express";
import { languageListRouter } from "./list";

export const languageRouter = Router();

languageRouter.use(
    Router()
        .use(languageListRouter)
)