import imagekit from "../config/imagekit.js";
import { toFile } from "@imagekit/nodejs";

export const uploadImageService = async (file: Express.Multer.File) => {

    const response = await imagekit.files.upload({
        file: await toFile(file.buffer, file.originalname),
        fileName: file.originalname,
        folder: "/social-posts",
        useUniqueFileName: true,
    });

    return {
        imageUrl: response.url,
        fileId: response.fileId,
    };
};