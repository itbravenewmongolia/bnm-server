import { Router } from "express";
import { referenceCreateRouter } from "./create";
import { referenceDeleteRouter } from "./delete";
import { referenceGetRouter } from "./get";
import { referenceListRouter } from "./list";
import { referenceUpdateRouter } from "./update";

export const referenceRouter = Router();

referenceRouter.use(
  Router()
    .use(referenceCreateRouter)
    .use(referenceDeleteRouter)
    .use(referenceGetRouter)
    .use(referenceListRouter)
    .use(referenceUpdateRouter)
)