import { NextFunction } from "express";
import { Request, Response } from "./user-sign";
import { ValidationError } from "../utils/error-handlers";

const VALIDATION = ["NONE", "REGISTER", "FORGOT", "CHANGE_PASSWORD", "AUTHORIZED"];

export const user = (sessionScope: string) => async (req: Request, res: Response, next: NextFunction) => {
  console.log("aaa->", sessionScope, req.sessionScope);
  if (VALIDATION.indexOf(sessionScope) <= VALIDATION.indexOf(req.sessionScope!))
    return next();
  next(new ValidationError("Хэрэглэгч олдсонгүй"));
};