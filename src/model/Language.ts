import mongoose, { Document, Schema } from "mongoose";
import { IAdmin } from "./Admin";

export interface Language extends Document {
    key: string;
    mongolia: string;
    english: string;
    korea: string;
    germany: string;
    france: string;
    japanese: string;
    chinese: string;
    russia: string;
    italy: string;
    spain: string;
    arabic: string;
    createdBy: IAdmin | string;
    upddatedBy: IAdmin | string;
    deletedBy: IAdmin | string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date;
}

const LanguageSchema = new Schema<Language>({
    key: String,
    mongolia: String,
    english: String,
    korea: String,
    germany: String,
    france: String,
    japanese: String,
    chinese: String,
    russia: String,
    italy: String,
    spain: String,
    arabic: String,
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: "Admin"
    },
    upddatedBy: {
        type: Schema.Types.ObjectId,
        ref: "Admin"
    },
    deletedAt: {
        type: Date,
        default: null
    },
    deletedBy: {
        type: Schema.Types.ObjectId,
        ref: "Admin"
    },
}, {
    timestamps: true
});

LanguageSchema.index({ createdAt: 1 })
export const Language = mongoose.model<Language>("Language", LanguageSchema);