import { Router } from "express";
import { contactCreateRouter } from "./create";
import { contactDeleteRouter } from "./delete";
import { contactGetRouter } from "./get";
import { contactListRouter } from "./list";
import { contactUpdateRouter } from "./update";

export const contactRouter = Router();

contactRouter.use(
  Router()
    .use(contactCreateRouter)
    .use(contactDeleteRouter)
    .use(contactGetRouter)
    .use(contactListRouter)
    .use(contactUpdateRouter)
);
