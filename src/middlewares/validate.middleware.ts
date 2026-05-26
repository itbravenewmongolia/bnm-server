import { NextFunction, Request, Response } from "express";
import Joi from "joi";

export const validate = (schema: Joi.Schema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const data = req.method === "GET" ? req.query : req.body;

    const { error } = schema.validate(data, {
      abortEarly: false,
      errors: {
        wrap: { label: false },
      },
    });

    if (error) {
      console.log("error ", error);
      return res.status(400).send({
        message: error.details[0].message,
        errors: error.details.map((d) => d.message),
      });
    }

    next();
  };
};