import { ERRORS, permissions } from "../../../constant";
import { Permission } from "../../../model/Permission";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { Role } from "../../../model/Role";
import { validate } from "../../../middlewares/validate.middleware";
import Joi from "joi";
import { NotfoundError } from "../../../utils/error-handlers";
import { NextFunction, Router } from "express";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  name       : Joi.string().max(100).required(),
  description: Joi.string().max(500).required(),
  userType   : Joi.string().optional(),
  permissions: Joi.array()
    .items(
      Joi.object({
        code     : Joi.string().max(45).required(),
        isFull   : Joi.boolean().required(),
        isRead   : Joi.boolean().required(),
        isWrite  : Joi.boolean().required(),
        isEdit   : Joi.boolean().required(),
        isRemove : Joi.boolean().required(),
        isExport : Joi.boolean().required(),
        isApprove: Joi.boolean().required()
      }),
    )
    .min(1)
    .required()
});

type IPerm = {
  code: string;
  isFull: boolean;
  isRead: boolean;
  isWrite: boolean;
  isEdit: boolean;
  isRemove: boolean;
  isExport: boolean;
  isApprove: boolean;
};

type IBody = {
  name: string;
  description: string;
  permissions: IPerm[];
  userType: string;
};

export const roleCreateRouter = Router().post("/", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const { name, description, permissions: perms, userType }: IBody = req.body;

  const role = new Role({
    name,
    description,
    userType
  });

  const rawPermissions = perms.map((perm) => {
    return new Permission({
      role     : role._id,
      code     : perm.code,
      isFull   : perm.isFull,
      isRead   : perm.isRead,
      isEdit   : perm.isEdit,
      isWrite  : perm.isWrite,
      isRemove : perm.isRemove,
      isExport : perm.isExport,
      isApprove: perm.isApprove
    });
  });
  const initPermissions = permissions;
  for (const rawPermission of rawPermissions) {
    const initPermission = initPermissions.find((item) => item.code === rawPermission.code);

    if (!initPermission) {
      return next(new NotfoundError("Хандах эрх хүрэлцэхгүй байна."));
    }

    if (initPermission.isFull === "off" && rawPermission.isFull === true) {
      return next(new NotfoundError("Хандах эрх хүрэлцэхгүй байна."));
    }

    if (initPermission.isRead === "off" && rawPermission.isRead === true) {
      return next(new NotfoundError("Хандах эрх хүрэлцэхгүй байна."));
    }

    if (initPermission.isWrite === "off" && rawPermission.isWrite === true) {
      return next(new NotfoundError("Хандах эрх хүрэлцэхгүй байна."));
    }

    if (initPermission.isEdit === "off" && rawPermission.isEdit === true) {
      return next(new NotfoundError("Хандах эрх хүрэлцэхгүй байна."));
    }

    if (initPermission.isRemove === "off" && rawPermission.isRemove === true) {
      return next(new NotfoundError("Хандах эрх хүрэлцэхгүй байна."));
    }

    if (initPermission.isApprove === "off" && rawPermission.isApprove === true) {
      return next(new NotfoundError("Хандах эрх хүрэлцэхгүй байна."));
    }

    if (initPermission.isExport === "off" && rawPermission.isExport === true) {
      return next(new NotfoundError("Хандах эрх хүрэлцэхгүй байна."));
    }
  }

  await Permission.insertMany(rawPermissions);

  role.set({
    permissions: rawPermissions.map((p) => p._id)
  });

  await role.save();

  res.json({
    _id: role._id
  });
});


export const apiRoleUpdate: IApi = {
  uri: "/api/roles/:id",
  method: "POST",
  body: {
    name: "string",
    description: "string",
    userType: "string",
    permissions: "string[]",
  },
  response: "IRole",
  description: "Admin feature update api",
  validations: ["Check admin"]
}