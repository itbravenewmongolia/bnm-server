import fs from "fs";

export const create = (path: fs.PathLike) => {
    return new Promise<void>((resolve, reject) => {
        fs.stat(path, (err) => {
            if (err) {
                fs.mkdir(path, "777", (err) => {
                    if (err) return reject(new Error(`Error mkdir: ${err}`));

                    resolve();
                });
            } else {
                resolve();
            }
        });
    });
};

export default {
    create
};
