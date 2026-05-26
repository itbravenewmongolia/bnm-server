import Joi from "joi";
import { Request, Response } from "../../../middlewares/user-auth";
import { createExpireIn, signIn } from "../../../middlewares/user-sign";
import { User } from "../../../model/User";
import { validate } from "../../../middlewares/validate.middleware";
import { NextFunction, Router } from "express";
import { ValidationError } from "../../../utils/error-handlers";
import { SESSION_SCOPE } from "../../../constant";

const schema = Joi.object({
  email: Joi.string().max(255).required()
});

export const authForgotRouter = Router().post("/forgot", validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    email
  } = req.body;

  const user = await User.findOne({
    email: email.toLowerCase().trim(),
  });

  if (!user) {
    return next(new ValidationError("Хэрэглэгч олдсонгүй!"));
  }

  signIn(
    res,
    {
      user: user,
      expiresIn: createExpireIn(24 * 30, "hours"),
    },
    SESSION_SCOPE.FORGOT
  );
});