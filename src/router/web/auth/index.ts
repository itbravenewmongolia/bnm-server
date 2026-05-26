import { Router } from "express";
import { authLogoutRouter } from "./logout";
import { authMeRouter } from "./me";
import { authRegisterRouter } from "./register";
import { authLoginRouter } from "./login";
import { sign } from "../../../middlewares/user-sign";
import { SESSION_SCOPE } from "../../../constant/SESSION_SCOPE";
import { authChangePasswordRouter } from "./change-password";
import { authForgotRouter } from "./forgot";

export const authRouter = Router();
const signMiddleware = sign(SESSION_SCOPE.CHANGE_PASSWORD);
const signMiddlewareAuth = sign(SESSION_SCOPE.AUTHORIZED);

authRouter.use(
  Router()
    .use(authLoginRouter)
    .use(signMiddlewareAuth, authLogoutRouter)
    .use(signMiddlewareAuth, authMeRouter)
    .use(authRegisterRouter)
    .use(authForgotRouter)
    .use(signMiddleware, authChangePasswordRouter)
)