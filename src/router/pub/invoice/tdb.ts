import { NextFunction, Request, Response, Router } from "express";
import axios from "axios";
import { Invoice } from "../../../model/Invoice";
import { Payment } from "../../../model/Payment";

function generateTdbOrderId(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const randomStr = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `TDB${timestamp}${randomStr}`.slice(0, 20);
}

export const pubInvoiceTdbRouter = Router().post(
  "/:token/tdb",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { token } = req.params;

      const invoice = await Invoice.findOne({ token, deletedAt: null });

      if (!invoice) {
        res.status(404).json({ success: false, error: "Invoice not found" });
        return;
      }

      if (invoice.status === "PAID") {
        res.status(400).json({ success: false, error: "Invoice already paid" });
        return;
      }

      if (invoice.status === "CANCELED") {
        res.status(400).json({ success: false, error: "Invoice is canceled" });
        return;
      }

      const tdbOrderId = generateTdbOrderId();

      const payment = new Payment({
        amount: invoice.amount,
        currency: invoice.currency,
        description: invoice.description,
        method: "tdb",
        invoice: invoice._id,
        status: "PENDING",
        statusDate: new Date(),
        tdb: { tdbOrderId },
      });
      payment.markModified("tdb");
      await payment.save();

      const paymentId = (payment._id as any).toString();

      invoice.tdbPayment = paymentId;
      await invoice.save();

      const data = {
        order: {
          typeRid: "1",
          amount: invoice.amount,
          currency: invoice.currency,
          language: "en",
          hppRedirectUrl: `https://bravenewmongoliatours.com/en/invoice/${token}/success?paymentId=${paymentId}`,
          title: invoice.name,
          description: invoice.description,
        },
      };

      const username = process.env.TDB_USERNAME;
      const password = process.env.TDB_PASSWORD;
      const basicToken = Buffer.from(`${username}:${password}`).toString("base64");

      const tdbResponse = await axios({
        method: "post",
        url: process.env.TDB_URL,
        maxBodyLength: Infinity,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${basicToken}`,
        },
        data,
      });

      const { id, password: tdbPassword, hppUrl } = tdbResponse.data.order;
      const paymentUrl = `${hppUrl}/?id=${id}&password=${tdbPassword}`;

      payment.tdb = { tdbOrderId, tdbResponseId: id };
      payment.markModified("tdb");
      await payment.save();

      res.json({ success: true, url: paymentUrl });
    } catch (err: any) {
      console.error("TDB invoice payment error:", err.response?.data || err.message);
      next(err);
    }
  }
);
