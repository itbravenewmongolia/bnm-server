import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { Admin } from "../../../model/Admin";
import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { NotfoundError, ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { IRole, Role } from "../../../model/Role";

const schema = Joi.object({
  email: Joi.string().email().required(),
  firstName: Joi.string().required(),
  lastName: Joi.string().required(),
  phone: Joi.string().required(),
  role: Joi.string().optional(),
});

type IBody = {
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  role?: string;
};

export const adminUpdateRouter = Router().put("/:id", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const { email, firstName, lastName, phone, role: roleId }: IBody = req.body;
  const admin = await Admin.findById(id);
  if ( !admin ) {
    return next(new NotfoundError("Хэрэглэгч олдсонгүй"));
  }

  const existingUser = await Admin.findOne({ email, _id: { $ne: admin._id } });

  if ( existingUser ) {
    return next(new ValidationError("Имэйл хаяг бүртгэлтэй байна!"));
  }

  let role: IRole | null = null
  if ( roleId ) {
    role = await Role.findById(roleId);
    if ( !role ) {
      return next( new ValidationError("Хандах эрх олдсонгүй."))
    }
  }
  admin.set({
    role: role,
    email,
    firstName,
    lastName,
    phone,
  });
  await admin.save();

  res.json(admin);
});

export const apiAdminUpdate: IApi = {
  uri: "/api/admins/:id",
  method: "PUT",
  body: {
    email: "string",
    firstName: "string",
    lastName: "string",
    phone: "string",
  },
  response: "IAdmin",
  description: "Admin user update api",
  validations: ["Check admin"]
}