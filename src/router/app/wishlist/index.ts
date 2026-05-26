import { Router } from "express";
import { wishlistAddRouter } from "./add";
import { wishlistListRouter } from "./list";

export const wishlistRouter = Router();

wishlistRouter.use(
  Router()
    .use(wishlistAddRouter)
    .use(wishlistListRouter)
)