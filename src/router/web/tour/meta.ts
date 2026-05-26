import { NextFunction, Router } from "express";
import { Request, Response } from "../../../middlewares/user-auth";

export const tourBookRouter = Router().post("/meta", async (req: Request, res: Response, next: NextFunction) => {
  const pixelId = '3945514282262067';
  const accessToken = '1426506235686519|g6se2BFyUqWNsIqEzECeWtrjZkg';
  // const endpoint = `https://graph.facebook.com/v12.0/${pixelId}/events`;
  // const eventData = {
  //   data: [
  //     {
  //       event_name: 'Purchase',
  //       event_time: Math.floor(Date.now() / 1000),
  //       user_data: {
  //         em: ['e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'],
  //         ph: ['a665a45920422f9d417e4867efdc4fb8'],
  //       },
  //       custom_data: {
  //         value: 150000,
  //         currency: 'USD',
  //         content_ids: ['SKU123'],
  //       },
  //       event_id: 'order_12345',
  //     },
  //   ],
  // };

  // axios
  //   .post(endpoint, eventData, {
  //     headers: {
  //       Authorization: `Bearer ${accessToken}`,
  //     },
  //   })
  //   .then((response) => {
  //     console.log('Successfully sent event data:', response.data);
  //   })
  //   .catch((error) => {
  //     console.error('Error sending event data:', error);
  //   });

  res.json({
    success: true
  })
});
