import { Router } from "express";
import { contactCreateRouter } from "./create";

export const contactRouter = Router();

contactRouter.use(
  Router()
    .use(contactCreateRouter)
);
