import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import cookieParser from "cookie-parser";
import compression from "compression";
import useragent from "express-useragent";
import fileUpload from "express-fileupload";
import { errorCatcher } from "./utils/error-handlers";
import { router } from "./router";
import { Request, Response, NextFunction } from "express";

export const app = express();

// app.use(
//   cors({
//     credentials: true,
//   })
// );
app.get("/api/test", (req: Request, res: Response) => {
  res.json({ message: "Server is working!" });
});
app.use(useragent.express());
app.use(fileUpload());

app.use(compression());

app.use(bodyParser.json());

app.use(cookieParser());

app.use("/", router);

app.use(errorCatcher)
