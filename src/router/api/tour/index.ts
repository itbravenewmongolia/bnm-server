import { Router } from "express";
import { tourCreateRouter } from "./create";
import { tourDeleteRouter } from "./remove";
import { tourGetRouter } from "./get";
import { tourListRouter } from "./list";
import { tourUpdateRouter } from "./update";
import { tourBookingListRouter } from "./booking";
import { tourBookingStatusRouter } from "./booking-status";
import { tourGroupListRouter } from "./group-tour";
import { tourAddGroupCreateRouter } from "./add-group";
import { tourGroupDeletedRouter } from "./remove-group";
import { tourGroupUpdatedRouter } from "./update-group";
import { tourAddUserGroupRouter } from "./group-add-user";
import { tourGroupUserListRouter } from "./group-tour-users";

export const tourRouter = Router();

tourRouter.use(
  Router()
    .use(tourCreateRouter)
    .use(tourGroupListRouter)
    .use(tourBookingListRouter)
    .use(tourGetRouter)
    .use(tourListRouter)
    .use(tourDeleteRouter)
    .use(tourUpdateRouter)
    .use(tourBookingStatusRouter)
    .use(tourAddGroupCreateRouter)
    .use(tourGroupDeletedRouter)
    .use(tourGroupUpdatedRouter)
    .use(tourAddUserGroupRouter)
    .use(tourGroupUserListRouter)
)