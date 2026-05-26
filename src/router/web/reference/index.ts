import { Router } from "express";
import { referenceListRouter } from "./list";

export const referenceRouter = Router();

referenceRouter.use(
  Router()
    .use(referenceListRouter)
)