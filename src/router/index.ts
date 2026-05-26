import { Router } from "express";
import { apiRouter } from "./api";
import { appRouter } from "./app";
import { pubRouter } from "./pub";
import { webRouter } from "./web";
import { erpRouter } from "./erp";
export const router = Router()

apiRouter.get("/test", (req, res) => {
  res.json({ message: "API test works!" });
});
router.use(
  "/api",
  Router()
    .use(apiRouter)
)

router.use(
  "/app",
  Router()
    .use(appRouter)
)

router.use(
  "/pub",
  Router()
    .use(pubRouter)
)

router.use(
  "/web",
  Router()
    .use(webRouter)
)

router.use(
  "/erp",
  Router()
    .use(erpRouter)
)