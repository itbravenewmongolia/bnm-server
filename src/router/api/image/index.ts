import { Router } from "express";
import { imageListRouter } from "./list";
import { imageUploadRouter } from "./upload";
import { imageNewUploadRouter } from "./new-upload";

export const imageRouter = Router();

imageRouter.use(
  Router()
    .use(imageListRouter)
    .use(imageUploadRouter)
    .use(imageNewUploadRouter)
)