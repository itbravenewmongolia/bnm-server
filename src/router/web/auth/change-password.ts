import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { SESSION_SCOPE } from "../../../constant";
import { ForbiddenError, ValidationError } from "../../../utils/error-handlers";
import { createExpireIn, signIn } from "../../../middlewares/user-sign";

const schema = Joi.object({
  oldPassword: Joi.string().max(255).optional().allow(null, ""),
  password: Joi.string().max(255).required()
});

type IBody = {
  oldPassword?: string | null;
  password: string;
}

export const authChangePasswordRouter = Router().post("/change-password", appAuth(true), validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    oldPassword,
    password
  } = req.body as IBody;

  if (req.sessionScope !== SESSION_SCOPE.AUTHORIZED && req.sessionScope !== SESSION_SCOPE.CHANGE_PASSWORD) {
    return next(new ForbiddenError("Хэрэглэгчийн нууц үг солих эрхгүй байна!"));
  }

  if (req.sessionScope === SESSION_SCOPE.AUTHORIZED && !(await req.user!.validatePassword(oldPassword!))) {
    return next(new ValidationError("Хуучин нууц үг буруу байна!"));
  }

  await req.user!.createPassword(password);

  await req.user
    ?.set({
      userStatus: "VERIFIED",
      userStatusDate: new Date()
    })
    .save();

  signIn(
    res,
    {
      user: req.user!,
      expiresIn: createExpireIn(24 * 30, "hours"),
    },
    SESSION_SCOPE.AUTHORIZED
  );
});