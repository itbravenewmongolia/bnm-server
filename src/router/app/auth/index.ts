import { Router } from "express";
import { authLogoutRouter } from "./logout";
import { authMeRouter } from "./me";
import { authRegisterRouter } from "./register";
import { authLoginRouter } from "./login";
import { authForgotRouter } from "./forgot";
import { SESSION_SCOPE } from "../../../constant";
import { sign } from "../../../middlewares/user-sign";
import { authChangePasswordRouter } from "./change-password";
import { authDeactiveRouter } from "./deactive";

export const authRouter = Router();
const signMiddleware = sign(SESSION_SCOPE.CHANGE_PASSWORD);
const signMiddlewareAuth = sign(SESSION_SCOPE.AUTHORIZED);

authRouter.use(
  Router()
    .use(authLoginRouter)
    .use(authLogoutRouter)
    .use(signMiddlewareAuth, authMeRouter)
    .use(signMiddlewareAuth, authRegisterRouter)
    .use(authForgotRouter)
    .use(authDeactiveRouter)
    .use(signMiddleware, authChangePasswordRouter)
)