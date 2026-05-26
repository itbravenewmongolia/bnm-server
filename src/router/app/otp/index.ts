import { Router } from "express";
import { otpGetRouter } from "./get";
import { otpVerifyRouter } from "./verify";
import { sign } from "../../../middlewares/user-sign";
import { SESSION_SCOPE } from "../../../constant";

export const otpRouter = Router();
const signMiddleware = sign(SESSION_SCOPE.FORGOT);

otpRouter.use(
  Router()
    .use(signMiddleware, otpGetRouter)
    .use(signMiddleware, otpVerifyRouter)
);