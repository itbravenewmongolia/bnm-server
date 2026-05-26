import { Router } from "express";
import { beautifulPlaceRouter } from "./beautiful-place";
import { featureRouter } from "./feature";
import { merchantRouter } from "./merchant";
import { foodRouter } from "./food";
import { referenceRouter } from "./reference";
import { commercialRouter } from "./commercial";
import { propertyRouter } from "./property";
import { infoCategoryRouter } from "./info-category";
import { infoRouter } from "./info";
import { tourRouter } from "./tour";
import { dayLightTourRouter } from "./day-light-tour";
import { contactRouter } from "./contact";
import { bannerRouter } from "./banner";
import { authRouter } from "./auth";
import { otpRouter } from "./otp";
import { bookingRouter } from "./booking";
import { invoiceRouter } from "./invoice";

export const webRouter = Router();

webRouter.use(
  "/beautiful-places",
  Router()
    .use(beautifulPlaceRouter)
)

webRouter.use(
  "/features",
  Router()
    .use(featureRouter)
)

webRouter.use(
  "/merchants",
  Router()
    .use(merchantRouter)
)

webRouter.use(
  "/foods",
  Router()
    .use(foodRouter)
)

webRouter.use(
  "/references",
  Router()
    .use(referenceRouter)
)

webRouter.use(
  "/commercials",
  Router()
    .use(commercialRouter)
)

webRouter.use(
  "/properties",
  Router()
    .use(propertyRouter)
)

webRouter.use(
  "/info-categories",
  Router()
    .use(infoCategoryRouter)
)

webRouter.use(
  "/infos",
  Router()
    .use(infoRouter)
)

webRouter.use(
  "/tours",
  Router()
    .use(tourRouter)
)

webRouter.use(
  "/day-light-tours",
  Router()
    .use(dayLightTourRouter)
)

webRouter.use(
  "/contacts",
  Router()
    .use(contactRouter)
)

webRouter.use(
  "/banners",
  Router()
    .use(bannerRouter)
)

webRouter.use(
  "/auth",
  Router()
    .use(authRouter)
)

webRouter.use(
  "/otp",
  Router()
    .use(otpRouter)
)

webRouter.use(
  "/bookings",
  Router()
    .use(bookingRouter)
)

webRouter.use(
  "/invoices",
  Router()
    .use(invoiceRouter)
)
