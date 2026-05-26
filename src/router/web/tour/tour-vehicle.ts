import { NextFunction, Router } from "express";
import Joi from "joi";
import { QueryOptions } from "mongoose";
import { Request, Response } from "../../../middlewares/user-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { TourVehicle } from "../../../model/TourVehicle";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
    query: Joi.string().optional().allow(null, ""),
    page: Joi.number().integer().min(1).required(),
    limit: Joi.number().integer().min(1).required()
});

type IFilter = {
    query: string;
    page: number;
    limit: number;
}

export const tourVehicleListRouter = Router().get("/vehicles", validate(schema), async (req: Request, res: Response, next: NextFunction) => {
    const {
        query,
        page,
        limit,
    } = req.query as unknown as IFilter;

    const filters: QueryOptions = { deletedAt: null, parent: null };

    if (query && query !== "") {
        filters.$or = [{
            name: {
                $regex: new RegExp(query, "i")
            }
        }];
    }

    const count = await TourVehicle.countDocuments(filters);
    const rows = await TourVehicle.find(filters)
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit))
        .sort({
            sort: 1
        })
        .populate([{
            path: "mainImage",
            model: "Image"
        }]);

    res.json({
        rows: rows,
        count: count
    });
});

export const webTourVehicleList: IApi = {
    uri: "/web/tour-vehicle",
    method: "GET",
    response: "ITourVehicle[]",
    description: "Tour vehicle list api",
    validations: ["Check admin"]
};