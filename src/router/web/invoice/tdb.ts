import { NextFunction, Router } from "express";
import Joi from "joi";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { validate } from "../../../middlewares/validate.middleware";
import axios from "axios";
import { Payment } from "../../../model/Payment";
import { Tour } from "../../../model/Tour";

function generateTdbOrderId(): string {
  const timestamp = Date.now().toString().slice(-6);
  const randomStr = Math.random().toString(36).substring(2, 5).toUpperCase(); // 3 санамсаргүй тэмдэгт
  return `TDB${timestamp}${randomStr}`;
}

enum PLATFORM {
  "WhatsApp" = "WhatsApp",
  "Instagram" = "Instagram",
  "Email" = "Email",
  "Viber" = "Viber",
  "Telegram" = "Telegram",
}

const schema = Joi.object({
  amount: Joi.number().required(),
  currency: Joi.string().required(),
  title: Joi.string().optional(),
  description: Joi.string().optional(),
  tour: Joi.string().required(),
  firstName: Joi.string().optional(),
  lastName: Joi.string().optional(),
  contactInfos: Joi.array().items(
    Joi.object({
      platFrom: Joi.string().valid(...Object.values(PLATFORM)).optional().allow(null, ""),
      value: Joi.string().optional().allow(null, ""),
    })
  ).allow(null),
  travelers: Joi.number().optional(),
  duration: Joi.string().optional(),
  month: Joi.string().optional(),
});

type IBody = {
  amount: number;
  currency: string;
  title: string;
  description: string;
  tour: string;
  firstName: string;
  lastName: string;
  contactInfos: {
    platFrom: string;
    value: string;
  }[],
  travelers: number;
  duration: string;
  month: string;
};

export const invoiceTdbRouter = Router().post("/tdb", validate(schema), appAuth(true), async (req: Request, res: Response, next: NextFunction) => {
  const {
    amount,
    currency,
    title,
    tour,
    description,
    firstName,
    lastName,
    contactInfos,
    travelers,
    duration,
    month
  }: IBody = req.body;

  const selectedTour = await Tour.findById(tour);
  if (!selectedTour) {
    res.status(404).json({
      success: false,
      error: "Tour not found"
    });
    return
  }

  const tdbOrderId = generateTdbOrderId();

  const payment = new Payment({
    amount,
    currency,
    description,
    method: "tdb",
    user: req.user?._id as any,
    status: "PENDING",
    statusDate: new Date(),
  });
  payment.tdb = { ...req.body, tdbOrderId };
  payment.markModified('tdb');
  await payment.save();

  const paymentId = (payment._id as any).toString();
  const data = {
    order: {
      typeRid: "1",
      amount,
      currency,
      language: "en",
      hppRedirectUrl: `https://bravenewmongoliatours.com/en/book-now/${tour}/success?paymentId=${paymentId}`,
      title: "travel payment",
      description
    }
  }

  const username = process.env.TDB_USERNAME;
  const password = process.env.TDB_PASSWORD;
  const token = Buffer.from(`${username}:${password}`).toString('base64');

  const config = {
    method: "post",
    url: process.env.TDB_URL,
    maxBodyLength: Infinity,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Basic ${token}`
    },
    data: data
  };

  try {
    console.log('TDB request URL:', process.env.TDB_URL);
    console.log('TDB request data:', JSON.stringify(data, null, 2));
    const response = await axios(config);
    console.log('Амжилттай:', response.data);
    const { id, password: tdbPassword, hppUrl } = response.data.order;

    const paymentUrl = `${hppUrl}/?id=${id}&password=${tdbPassword}`;

    payment.tdb = { ...req.body, tdbOrderId, tdbResponseId: id };
    payment.markModified('tdb');
    await payment.save();

    res.json({
      success: true,
      url: paymentUrl
    });

  } catch (error: any) {
    await payment.set({
      status: "FAILED",
      statusDate: new Date(),
    }).save();
    console.error('Алдаа ирлээ:', error.response?.data || error.message);
    res.status(400).json({
      success: false,
      error: error.response?.data
    });
  }
});