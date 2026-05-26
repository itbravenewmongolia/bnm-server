import { NextFunction, Router } from "express";
import { auth, ExpressFiles, Request, Response } from "../../../middlewares/admin-auth";
import { v4 as uuidv4 } from "uuid";
import xlsx from "node-xlsx";
import path from "path";
import os from "os";
import { Language } from "../../../model/Language";
import { ValidationError } from "../../../utils/error-handlers";

export const languageImportRouter = Router().post("/import", auth, async (req: Request, res: Response, next: NextFunction) => {

    if (!req.files || !req.files.file) {
        return next(new ValidationError("File not found."));
    }
    const { file } = req.files as ExpressFiles;

    const filename = `${uuidv4()}.xlsx`;
    const filepath = path.resolve(`${os.tmpdir()}/${filename}`);
    await file.mv(filepath);
    const workSheetsFromFile = xlsx.parse(filepath);
    const sheet1 = workSheetsFromFile[0].data;

    const startRow = 1;
    let endRow = sheet1.length;
    const languages = [];
    const isRowEmpty = (row: any[]) => !row || row.every(cell => !cell?.toString().trim());

    for (let i = startRow; i < endRow; i++) {
        const row = sheet1[i];

        if (isRowEmpty(row)) continue;

        const key = row[1]?.toString().trim();
        if (!key) continue;

        languages.push({
            key: key ? key.trim() : "",
            english: row[2] ? row[2].trim() : "",
            mongolia: row[3] ? row[3].trim() : "",
            germany: row[4] ? row[4].trim() : "",
            korea: row[5] ? row[5].trim() : "",
            japanese: row[6] ? row[6].trim() : "",
            chinese: row[7] ? row[7].trim() : "",
            russia: row[8] ? row[8].trim() : "",
            france: row[9] ? row[9].trim() : "",
            spain: row[10] ? row[10].trim() : "",
            // italy: row[10] ? row[10].trim() : "",
            // arabic: row[12] ? row[12].trim() : "",
        });
    }

    if (languages.length > 0) {
        await Language.deleteMany();
        await Language.insertMany(languages);
    }

    res.json({
        success: true
    })
});
