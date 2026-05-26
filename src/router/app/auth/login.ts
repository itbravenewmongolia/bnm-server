import { NextFunction, Router } from "express";
import { validate } from "../../../middlewares/validate.middleware";
import Joi from "joi";
import { Request, Response } from "../../../middlewares/user-auth";
import { NotfoundError, UnauthorizedError } from "../../../utils/error-handlers";
import { SESSION_SCOPE } from "../../../constant";
import { createExpireIn, signIn } from "../../../middlewares/user-sign";
import { User } from "../../../model/User";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  userName: Joi.string().required(),
  password: Joi.string().required()
});

type IBody = {
  userName: string,
  password: string
}

export const authLoginRouter = Router().post("/login", validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    userName,
    password
  }: IBody = req.body;

  const user = await User.findOne({ userName: userName, userStatus: "VERIFIED" }).select('+password');
  if (!user) {
    console.log("userName ", userName)
    return next(new NotfoundError("Хэрэглэгч олдсонгүй"));
  }

  try {
    if (!(await user.validatePassword(password))) {
      return next(new UnauthorizedError("Нууц үг буруу байна!"))
    }

    user.set({
      sessionScope: SESSION_SCOPE.AUTHORIZED,
    });

    await user.save();

    signIn(
      res,
      {
        user: user,
        expiresIn: createExpireIn(24 * 30, "hours"),
      },
      SESSION_SCOPE.AUTHORIZED
    );
  } catch (err) {
    console.log("err", err);
    return next(err);
  }
})

export const appAuthLogin: IApi = {
  uri: "/apo/auth/login",
  method: "POST",
  body: {
    userName: "string",
    password: "string",
  },
  response: {
    tokenType: "string",
    accessToken: "string",
    refreshToken: "string",
    sessionState: "string",
    sessionScope: "string"
  },
  description: "App user login",
  validations: ["Check password"]
}