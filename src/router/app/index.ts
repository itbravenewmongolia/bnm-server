import { Router } from "express";
import { authRouter } from "./auth";
import { propertyRouter } from "./property";
import { propertyTagRouter } from "./property-tag";
import { wishlistRouter } from "./wishlist";
import { notificationRouter } from "./notification";
import { bookingRouter } from "./booking";
import { beautifulPlaceRouter } from "./beautiful-place";
import { featureRouter } from "./feature";
import { generalRouter } from "./general";
import { merchantRouter } from "./merchant";
import { commercialRouter } from "./commercial";
import { infoCategoryRouter } from "./info-category";
import { foodRouter } from "./food";
import { otpRouter } from "./otp";
import { bannerRouter } from "./banner";
import { paymentMethodRouter } from "./payment-method";
import { invoiceRouter } from "./invoice";

export const appRouter = Router();

appRouter.use(
  "/auth",
  Router()
    .use(authRouter)
)
appRouter.use(
  "/banners",
  Router()
    .use(bannerRouter)
)

appRouter.use(
  "/bookings",
  Router()
    .use(bookingRouter)
)

appRouter.use(
  "/notifications",
  Router()
    .use(notificationRouter)
)

appRouter.use(
  "/properties",
  Router()
    .use(propertyRouter)
)

appRouter.use(
  "/property-tags",
  Router()
    .use(propertyTagRouter)
)

appRouter.use(
  "/wishlists",
  Router()
    .use(wishlistRouter)
)

appRouter.use(
  "/beautiful-places",
  Router()
    .use(beautifulPlaceRouter)
)

appRouter.use(
  "/features",
  Router()
    .use(featureRouter)
)

appRouter.use(
  "/general",
  Router()
    .use(generalRouter)
)

appRouter.use(
  "/merchants",
  Router()
    .use(merchantRouter)
)

appRouter.use(
  "/commercials",
  Router()
    .use(commercialRouter)
)

appRouter.use(
  "/info-categories",
  Router()
    .use(infoCategoryRouter)
)

appRouter.use(
  "/foods",
  Router()
    .use(foodRouter)
)

appRouter.use(
  "/otp",
  Router()
    .use(otpRouter)
)

appRouter.use(
  "/payment-methods",
  Router()
    .use(paymentMethodRouter)
)

appRouter.use(
  "/invoices",
  Router()
    .use(invoiceRouter)
)
