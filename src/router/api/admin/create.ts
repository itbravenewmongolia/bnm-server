import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { ValidationError } from "../../../utils/error-handlers";
import { IReference, Reference } from "../../../model/Reference";
import { IApi } from "../../pub/documentation/get-apis";
import { IRole, Role } from "../../../model/Role";
import { Admin } from "../../../model/Admin";
import Joi from "joi";

const schema = Joi.object({
  email: Joi.string().email().required(),
  firstName: Joi.string().required(),
  lastName: Joi.string().required(),
  position: Joi.string().optional(),
  phone: Joi.string().required(),
  role: Joi.string().optional(),
});

type IBody = {
  email: string;
  firstName: string;
  lastName: string;
  position?: string;
  phone: string;
  role?: string;
};

export const adminCreateRouter = Router().post("/", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const { email, firstName, lastName, position, phone, role: roleId }: IBody = req.body;
  const existingUser = await Admin.findOne({ email });

  if (existingUser) {
    return next(new ValidationError("Имэйл хаяг бүртгэлтэй байна!"));
  }

  let reference: IReference | null = null;
  if (position) {
    reference = await Reference.findById(position)
    if (!reference) {
      return next(new ValidationError("Лавлах мэдээлэл олдсонгүй.!"))
    }
  }
  let role: IRole | null = null
  if (roleId) {
    role = await Role.findById(roleId);
    if (!role) {
      return next(new ValidationError("Хандах эрх олдсонгүй."))
    }
  }
  const admin = new Admin({
    role: role,
    position: reference,
    email,
    firstName,
    lastName,
    phone,
  });
  await admin.save();

  res.json(admin);
});

export const apiAdminCreate: IApi = {
  uri: "/api/admins",
  method: "POST",
  body: {
    role: "string",
    email: "string",
    position: "string",
    firstName: "string",
    lastName: "string",
    phone: "string",
  },
  response: "IAdmin",
  description: "Admin user update api",
  validations: ["Check admin"]
}

// "start": "npm run clean && npm run build-tsc && node -r dotenv/config dist/index.js",