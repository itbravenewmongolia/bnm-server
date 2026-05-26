import { Router } from "express";
import { userDeleteUserRouter } from "./delete";
import { userGetRouter } from "./get";
import { userListRouter } from "./list";
import { userUpdateRouter } from "./update";

export const userRouter = Router();

userRouter.use(
  Router()
    .use(userDeleteUserRouter)
    .use(userGetRouter)
    .use(userListRouter)
    .use(userUpdateRouter)
)