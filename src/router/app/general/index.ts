import { Router } from "express";
import { generalInitRouter } from "./init";

export const generalRouter = Router();

generalRouter.use(
  Router()
    .use(generalInitRouter)
)
