import { Router } from "express";
import { adminDeleteUserRouter, apiAdminDelete } from "./delete";
import { adminGetRouter, apiAdminGet } from "./get";
import { adminListRouter, apiAdminList } from "./list";
import { adminUpdateRouter, apiAdminUpdate } from "./update";
import { IApi } from "../../pub/documentation/get-apis";
import { adminCreateRouter, apiAdminCreate } from "./create";

export const adminRouter = Router();

adminRouter.use(
  Router()
    .use(adminCreateRouter)
    .use(adminDeleteUserRouter)
    .use(adminGetRouter)
    .use(adminListRouter)
    .use(adminUpdateRouter)
)

export const adminApiList: IApi[] = [
  apiAdminCreate,
  apiAdminList, 
  apiAdminDelete,
  apiAdminGet,
  apiAdminUpdate
];