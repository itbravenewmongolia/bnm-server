import { NextFunction, Request, Response } from "express";
import Joi from "joi";
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
  }
}

export class UnauthorizedError extends Error {
  constructor(message: string) {
    super(message);
  }
}

export class ForbiddenError extends Error {
  constructor(message: string) {
    super(message);
  }
}

export class NotfoundError extends Error {
  constructor(message: string) {
    super(message);
  }
}

export class UniqueError extends Error {
  constructor(message: string) {
    super(message);
  }
}

export function errorCatcher(error: Error, req: Request, res: Response, next: NextFunction) {
  if (error instanceof Joi.ValidationError) {
    return res.status(400).json({
      message: error.details[0]?.message
    });
  }

  if (error instanceof ValidationError) {
    return res.status(400).json({
      message: error.message
    });
  }

  if (error instanceof NotfoundError) {
    return res.status(404).json({
      message: error.message
    });
  }

  if (error instanceof UnauthorizedError) {
    return res.status(401).json({
      message: error.message
    });
  }

  if (error instanceof ForbiddenError) {
    return res.status(403).json({
      message: error.message
    });
  }

  if (error instanceof UniqueError) {
    return res.status(409).json({
      message: error.message
    });
  }
  
  res.status(500).json({
    message: 'Something went wrong'
  });
}