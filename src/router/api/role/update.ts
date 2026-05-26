import { NextFunction, Router } from "express";
import Joi from "joi";
import { QueryOptions } from "mongoose";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { IImage, Image } from "../../../model/Image";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Feature } from "../../../model/Feature";
import { Banner } from "../../../model/Banner";
import { IProperty, Property } from "../../../model/Property";
import { IVideo, Video } from "../../../model/Video";
import { BeautifulPlace } from "../../../model/BeautifulPlace";
import { Role } from "../../../model/Role";
import { ERRORS, permissions } from "../../../constant";
import { Permission } from "../../../model/Permission";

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
  role: string;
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

export const roleUpdateRouter = Router().put("/:id", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;
  const { name, description, permissions: perms, userType }: IBody = req.body;

  const role = await Role.findById(id);
  if (!role) throw new NotfoundError(ERRORS.ROLE_NOTFOUND);

  role.set({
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
      isWrite  : perm.isWrite,
      isEdit   : perm.isEdit,
      isRemove : perm.isRemove,
      isExport : perm.isExport,
      isApprove: perm.isApprove
    });
  });
  const initPermissions = permissions;
  for (const rawPermission of rawPermissions) {
    const initPermission = initPermissions.find((item) => item.code === rawPermission.code);

    if (!initPermission) {
      return next(new NotfoundError("Хандах эрх олдсонгүй."));
    }

    if (initPermission.isFull === "off" && rawPermission.isFull === true) {
      console.log("------------------->", rawPermission);
      return next(new NotfoundError("Хандах эрх хүрэлцэхгүй байна."));
    }

    if (initPermission.isRead === "off" && rawPermission.isRead === true) {
      console.log("------------------->", rawPermission);
      return next(new NotfoundError("Хандах эрх хүрэлцэхгүй байна."));
    }

    if (initPermission.isWrite === "off" && rawPermission.isWrite === true) {
      console.log("------------------->", rawPermission);
      return next(new NotfoundError("Хандах эрх хүрэлцэхгүй байна."));
    }

    if (initPermission.isEdit === "off" && rawPermission.isEdit === true) {
      console.log("------------------->", rawPermission);
      return next(new NotfoundError("Хандах эрх хүрэлцэхгүй байна."));
    }

    if (initPermission.isRemove === "off" && rawPermission.isRemove === true) {
      console.log("------------------->", rawPermission);
      return next(new NotfoundError("Хандах эрх хүрэлцэхгүй байна."));
    }

    if (initPermission.isApprove === "off" && rawPermission.isApprove === true) {
      console.log("------------------->", rawPermission);
      return next(new NotfoundError("Хандах эрх хүрэлцэхгүй байна."));
    }

    if (initPermission.isExport === "off" && rawPermission.isExport === true) {
      console.log("------------------->", rawPermission);
      return next(new NotfoundError("Хандах эрх хүрэлцэхгүй байна."));
    }
  }
  await Permission.deleteMany({ role: id });

  await Permission.insertMany(rawPermissions);

  role.set({
    permissions: rawPermissions.map((p) => p._id)
  });

  await role.save();
  console.log(" * * * * * * * * * * *");
  console.log("permissions", permissions);
  console.log(" * * * * * * * * * * *");

  res.json({
    _id: role._id
  });
});

export const apiRoleUpdate: IApi = {
  uri: "/api/roles/:id",
  method: "PUT",
  body: {
    name: "string",
    description: "string",
    userType: "string",
    permissions: "string[]",
  },
  response: "IRole",
  description: "Admin roles update api",
  validations: ["Check admin",]
}