import { Router } from "express";
import { propertyRouter } from "./property";
import { authRouter } from "./auth";
import { imageRouter } from "./image";
import { userRouter } from "./user";
import { propertyTagRouter } from "./property-tag";
import { bannerRouter } from "./banner";
import { featureRouter } from "./feature";
import { beautifulPlaceRouter } from "./beautiful-place";
import { referenceRouter } from "./reference";
import { generalRouter } from "./general";
import { bookingRouter } from "./booking";
import { merchantRouter } from "./merchant";
import { foodRouter } from "./food";
import { adminRouter } from "./admin";
import { roleRouter } from "./role";
import { commercialRouter } from "./commercial";
import { infoCategoryRouter } from "./info-category";
import { infoRouter } from "./info";
import { tourDayRouter } from "./tour-day";
import { tourPackageRouter } from "./tour-package";
import { tourActivitiesRouter } from "./tour-activities";
import { tourTagsRouter } from "./tour-tags";
import { tourRouter } from "./tour";
import { tourVehicleRouter } from "./tour-vehicle";
import { tourPricingOverviewRouter } from "./tour-pricing-overview";
import { dayLightTourRouter } from "./day-light-tour";
import { contactRouter } from "./contact";
import { languageRouter } from "./language";
import { paymentMethodRouter } from "./payment-method";
import { apiInvoiceRouter } from "./invoice";

export const apiRouter = Router()
apiRouter.use(
  "/auth",
  Router()
    .use(authRouter)
)

apiRouter.use(
  "admins",
  Router()
    .use(adminRouter)
)

apiRouter.use(
  "/bookings",
  Router()
    .use(bookingRouter)
)

apiRouter.use(
  "/images",
  Router()
    .use(imageRouter)
)

apiRouter.use(
  "/properties",
  Router()
    .use(propertyRouter)
)

apiRouter.use(
  "/property-tags",
  Router()
    .use(propertyTagRouter)
)

apiRouter.use(
  "/users",
  Router()
    .use(userRouter)
)

apiRouter.use(
  "/beautiful-places",
  Router()
    .use(beautifulPlaceRouter)
)

apiRouter.use(
  "/banners",
  Router()
    .use(bannerRouter)
)

apiRouter.use(
  "/features",
  Router()
    .use(featureRouter)
)

apiRouter.use(
  "/references",
  Router()
    .use(referenceRouter)
)

apiRouter.use(
  "/general",
  Router()
    .use(generalRouter)
)

apiRouter.use(
  "/merchants",
  Router()
    .use(merchantRouter)
)

apiRouter.use(
  "/foods",
  Router()
    .use(foodRouter)
)

apiRouter.use(
  "/roles",
  Router()
    .use(roleRouter)
)

apiRouter.use(
  "/commercials",
  Router()
    .use(commercialRouter)
)

apiRouter.use(
  "/info-categories",
  Router()
    .use(infoCategoryRouter)
)

apiRouter.use(
  "/infos",
  Router()
    .use(infoRouter)
)

apiRouter.use(
  "/tour-days",
  Router()
    .use(tourDayRouter)
)

apiRouter.use(
  "/tour-packages",
  Router()
    .use(tourPackageRouter)
)

apiRouter.use(
  "/tour-activities",
  Router()
    .use(tourActivitiesRouter)
)

apiRouter.use(
  "/tour-tags",
  Router()
    .use(tourTagsRouter)
)

apiRouter.use(
  "/tour",
  Router()
    .use(tourRouter)
)

apiRouter.use(
  "/day-light-tours",
  Router()
    .use(dayLightTourRouter)
)

apiRouter.use(
  "/tour-vehicles",
  Router()
    .use(tourVehicleRouter)
)

apiRouter.use(
  "/tour-pricing-overviews",
  Router()
    .use(tourPricingOverviewRouter)
)

apiRouter.use(
  "/contacts",
  Router()
    .use(contactRouter)
)

apiRouter.use(
  "/languague",
  Router()
    .use(languageRouter)
)

apiRouter.use(
  "/payment-methods",
  Router()
    .use(paymentMethodRouter)
)

apiRouter.use(
  "/invoices",
  Router()
    .use(apiInvoiceRouter)
)
