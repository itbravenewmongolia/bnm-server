import crypto from 'crypto';
import mongoose from 'mongoose';

export const random = () => crypto.randomBytes(128).toString('base64');
export const authentication = ( salt: string, password: string) => {
    return crypto.createHmac('sha256', [salt, password].join("/")).update(password).digest('hex');
}

export const ObjectId = (id?: string) => new mongoose.Types.ObjectId(id);