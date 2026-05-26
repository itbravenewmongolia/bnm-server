import { Router, Request, Response, NextFunction } from "express";
import { Admin } from "../../../model/Admin";
import { Attempt } from "../../../model/Attempt";
import { User } from "../../../model/User";
import { Image } from "../../../model/Image";
import { Video } from "../../../model/Video";
import { Banner } from "../../../model/Banner";
import { Booking } from "../../../model/Booking";
import { CancelRequest } from "../../../model/CancelRequest";
import { Feature } from "../../../model/Feature";
import { Invoice } from "../../../model/Invoice";
import { LastCode } from "../../../model/LastCode";
import { Notification } from "../../../model/Notification";
import { Payment } from "../../../model/Payment";
import { PaymentMethod } from "../../../model/PaymentMethod";
import { Property } from "../../../model/Property";
import { PropertyCalendar } from "../../../model/PropertyCalendar";
import { PropertyVersion } from "../../../model/PropertyVersion";
import { PropertyTag } from "../../../model/PropertyTag";
import { BeautifulPlace } from "../../../model/BeautifulPlace";
import { Reference } from "../../../model/Reference";
import { Merchant } from "../../../model/Merchant";
import { Transaction } from "../../../model/Transaction";
import { Wishlist } from "../../../model/Wishlist";
import { Food } from "../../../model/Food"
import { Permission } from "../../../model/Permission";
import { Role } from "../../../model/Role";
export const documentationGetModelsRouter = Router().get(
  "/models",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const models = [
        Admin,
        Attempt,
        User,
        Image,
        Video,
        Banner,
        Booking,
        CancelRequest,
        Feature,
        Invoice,
        LastCode,
        Notification,
        Payment,
        PaymentMethod,
        Property,
        PropertyCalendar,
        PropertyVersion,
        PropertyTag,
        BeautifulPlace,
        Reference,
        Merchant,
        Transaction,
        Wishlist,
        Food,
        Role,
        Permission
      ];

      function getSchemaFields(model: any) {
        const fields: Record<string, string> = {};

        for (const [path, schemaType] of Object.entries(model.schema.paths)) {
          if (["_id", "__v"].includes(path)) continue;

          let typeName = (schemaType as any).instance;
          if ((schemaType as any).options?.ref) {
            typeName = `ObjectId(${(schemaType as any).options.ref})`;
          }
          fields[path] = typeName;
        }
        return fields;
      }
      const result = models.map((model) => ({
        name: model.modelName,
        fields: getSchemaFields(model),
      }));

      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }
);
