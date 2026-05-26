import mongoose from "mongoose";
import { config } from "../config";
import { IImage, Image, ImageSchema } from "../model/Image";
import { IVideo, Video, VideoSchema } from "../model/Video";

let erpConnectionPromise: Promise<mongoose.Connection> | null = null;

const isValidObjectId = (id: string) => mongoose.Types.ObjectId.isValid(id);

const getErpConnection = async () => {
  if (!config.ERP_DB_URI) {
    return null;
  }

  if (!erpConnectionPromise) {
    erpConnectionPromise = mongoose.createConnection(config.ERP_DB_URI).asPromise();
  }

  return erpConnectionPromise;
};

const getErpImageModel = async () => {
  const connection = await getErpConnection();

  if (!connection) {
    return null;
  }

  return connection.models.Image || connection.model<IImage>("Image", ImageSchema);
};

const getErpVideoModel = async () => {
  const connection = await getErpConnection();

  if (!connection) {
    return null;
  }

  return connection.models.Video || connection.model<IVideo>("Video", VideoSchema);
};

export const resolveImageById = async (imageId?: string | null) => {
  if (!imageId || !isValidObjectId(imageId)) {
    return null;
  }

  const localImage = await Image.findById(imageId);

  if (localImage) {
    return localImage;
  }

  const ErpImage = await getErpImageModel();

  if (!ErpImage) {
    return null;
  }

  const erpImage = await ErpImage.findById(imageId).lean() as any;

  if (!erpImage) {
    return null;
  }

  return Image.findByIdAndUpdate(
    imageId,
    {
      name: erpImage.name,
      url: erpImage.url,
      blurHash: erpImage.blurHash,
      height: erpImage.height,
      width: erpImage.width,
      deletedAt: erpImage.deletedAt || null,
      deletedBy: erpImage.deletedBy || null,
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    }
  );
};

export const resolveImagesByIds = async (imageIds?: string[] | null): Promise<IImage[]> => {
  if (!imageIds || imageIds.length === 0) {
    return [];
  }

  const images = await Promise.all(imageIds.map((imageId) => resolveImageById(imageId)));

  return images.filter(Boolean) as IImage[];
};

export const resolveVideoById = async (videoId?: string | null) => {
  if (!videoId || !isValidObjectId(videoId)) {
    return null;
  }

  const localVideo = await Video.findById(videoId);

  if (localVideo) {
    return localVideo;
  }

  const ErpVideo = await getErpVideoModel();

  if (!ErpVideo) {
    return null;
  }

  const erpVideo = await ErpVideo.findById(videoId).lean() as any;

  if (!erpVideo) {
    return null;
  }

  return Video.findByIdAndUpdate(
    videoId,
    {
      title: erpVideo.title,
      description: erpVideo.description,
      url: erpVideo.url,
      width: erpVideo.width,
      height: erpVideo.height,
      duration: erpVideo.duration,
      thumbnail: erpVideo.thumbnail,
      blurhash: erpVideo.blurhash,
      image: erpVideo.image,
      deletedAt: erpVideo.deletedAt || null,
      deletedBy: erpVideo.deletedBy || null,
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    }
  );
};

export const resolveVideosByIds = async (videoIds?: string[] | null): Promise<IVideo[]> => {
  if (!videoIds || videoIds.length === 0) {
    return [];
  }

  const videos = await Promise.all(videoIds.map((videoId) => resolveVideoById(videoId)));

  return videos.filter(Boolean) as IVideo[];
};
