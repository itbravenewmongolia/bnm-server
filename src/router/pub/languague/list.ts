import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { IApi } from "../../pub/documentation/get-apis";
import { Language } from "../../../model/Language";
import { COUNTRY } from "../../../constant/COUNTRY";
interface ILanguage {
    key: string;
    mongolia?: string;
    english?: string;
    korea?: string;
    germany?: string;
    france?: string;
    japanese?: string;
    chinese?: string;
    russia?: string;
    italy?: string;
    spain?: string;
    arabic?: string;
    [key: string]: any;
}
export const languageListRouter = Router().get("/", appAuth(false), async (req: Request, res: Response, next: NextFunction) => {
    const userLanguageCode = (req.language || 'en').toLowerCase();
    console.log("userLanguageCode", userLanguageCode);
    const countryConfig = COUNTRY.find(c => c.code === userLanguageCode) || COUNTRY[0];
    const targetField = countryConfig.field as keyof ILanguage;

    const rows = await Language.find()
        .select(`key ${targetField}`)
        .sort({
            createdAt: 1
        })
        .lean();

    const formattedRows = rows.map((item: any) => {
        const value = item[targetField] ? item[targetField] : item.key
        const key = item.key
        return `${key}|${value}`
        // return {
        //     ...item,
        //     value: item[targetField] || ""
        // };
    });
    res.json(formattedRows);
});

export const pubLanguageList: IApi = {
    uri: "/pub/language",
    method: "GET",
    response: {
        count: "number",
        rows: "ILanguage[]"
    },
    description: "Admin languague list api",
    validations: ["Check admin"]
}