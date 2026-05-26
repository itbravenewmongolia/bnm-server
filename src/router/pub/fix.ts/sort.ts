import { Router } from "express";
import { Request, Response, NextFunction } from "express";
import { BeautifulPlace } from "../../../model/BeautifulPlace";
import { Banner } from "../../../model/Banner";
import { Feature } from "../../../model/Feature";

export const sortRouter = Router().get("/sort", async (req: Request, res: Response, next: NextFunction) => {
    const beautifulPlaces = await BeautifulPlace.find({ tours: {$exists: true}})
    if ( beautifulPlaces.length ) {
        for ( const item of beautifulPlaces ) {
            const data = []
            for ( const day of item.tours ) {
                let add = 0;
                data.push({
                    sort: add,
                    tour: day
                })
                add += 1;
            }
            item.set({
                tours: data
            })

            await item.save();
        }
    }
    res.status(200).json({
        message: "Sort fixed"
    });
});