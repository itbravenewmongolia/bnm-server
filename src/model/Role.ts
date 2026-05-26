import mongoose, { Document, Schema } from "mongoose";
import { IUser } from "./User";
import { IPermission } from "./Permission";

export interface IRole extends Document {
  _id: string;
  name: string;
  userType: string;
  provider: string;
  roleStatus: string;
  description: string;
  permissions: (IPermission | string);
  roleStatusDate: Date;
  status: boolean;
  createdBy: IUser;
  createdAt: Date;
  updatedBy: IUser;
  updatedAt: Date;
  deletedAt: Date;
}

const RoleSchema = new Schema<IRole>(
  {
    name          : String,
    userType      : String,
    roleStatus    : String,
    roleStatusDate: Date,
    status        : Boolean,
    description   : String,
    provider      : String,
    permissions   : [{
      type: Schema.Types.ObjectId,
      ref : "Permission"
    }],
    createdBy: {
      type: Schema.Types.ObjectId,
      ref : "User"
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref : "User"
    },
    deletedAt: {
      type   : Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

export const Role = mongoose.model<IRole>( "Role", RoleSchema );