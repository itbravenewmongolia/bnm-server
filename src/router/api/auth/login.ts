import { NextFunction, Router } from "express";
import { validate } from "../../../middlewares/validate.middleware";
import Joi from "joi";
import { Request, Response } from "../../../middlewares/admin-sign";
import { Admin } from "../../../model/Admin";
import { NotfoundError, UnauthorizedError } from "../../../utils/error-handlers";
import { ATTEMPT_STATUS, SESSION_SCOPE } from "../../../constant";
import { createExpireIn, signIn } from "../../../middlewares/admin-sign";
import { Attempt } from "../../../model/Attempt";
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

  const admin = await Admin.findOne({ userName: userName }).select('+password');

  if (!admin) {
    return next(new NotfoundError("Хэрэглэгч олдсонгүй"));
  }
  let attempt = new Attempt({
    admin            : admin,
    ipAddress        : req.useragent?.geoIp?.ipAddress
  });
  try {
    if (!(await admin.validatePassword(password))) {
      return next( new UnauthorizedError("Нууц үг буруу байна!"));
    }

    admin.set({
      sessionScope: SESSION_SCOPE.AUTHORIZED,
    });
    await admin.save();

    attempt.set({
      attemptStatus    : ATTEMPT_STATUS.SUCCESS,
      attemptStatusDate: new Date()
    });
    await attempt.save();

    signIn( 
      res,
      {
        admin: admin,
        expiresIn: createExpireIn(24 * 30, "hours"),
      },
      SESSION_SCOPE.AUTHORIZED
    );
  } catch (err) {
    attempt.set({
      attemptStatus    : ATTEMPT_STATUS.FAILED,
      attemptStatusDate: new Date()
    });
    await attempt.save();
    next(err);
  }
});

export const apiAuthLogin: IApi = {
  uri: "/api/auth/login",
  method: "POST",
  body: {
    userName: "string",
    password: "string",
  },
  response: {
    tokenType   : "string",
    accessToken : "string",
    refreshToken: "string",
    sessionState:"string",
    sessionScope: "string"
  },
  description: "Admin login",
  validations: ["Check admin", "Check password"]
}