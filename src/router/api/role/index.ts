import { Router } from "express";
import { roleCreateRouter } from "./create";
import { roleDeleteRouter } from "./delete";
import { roleGetRouter } from "./get";
import { roleListRouter } from "./list";
import { roleUpdateRouter } from "./update";

export const roleRouter = Router();

roleRouter.use(
  Router()
    .use(roleCreateRouter)
    .use(roleDeleteRouter)
    .use(roleGetRouter)
    .use(roleListRouter)
    .use(roleUpdateRouter)
)