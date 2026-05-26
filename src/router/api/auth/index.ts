import { Router } from "express";
import { authLoginRouter } from "./login";
import { authChangePasswordRouter } from "./change-password";
import { authLogoutRouter } from "./logout";
import { authMeRouter } from "./me";
import { authRegisterRouter } from "./register";

export const authRouter = Router();

authRouter.use(
  Router()
    .use(authChangePasswordRouter)
    .use(authLoginRouter)
    .use(authLogoutRouter)
    .use(authMeRouter)
    .use(authRegisterRouter)
)