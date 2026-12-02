import multer from "multer";
import path from "path";
import fs from "fs";

const uploadDir = "./uploads";

// Create uploads folder if it doesn't exist
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer DiskStorage
const storage = multer.diskStorage({

    destination: (req, file, callbackFunc) => {
        callbackFunc(null, uploadDir);
    },

    filename: (req, file, callbackFunc) => {

        const newFileName =
            Date.now() + "-" + Math.round(Math.random() * 1E9) +
            path.extname(file.originalname);

        callbackFunc(null, newFileName);
    }

});

// File Filter
const fileFilter = (req, file, callbackFunc) => {

    if (
        file.fieldname === "profileimage" &&
        file.mimetype.startsWith("image/")
    ) {
        return callbackFunc(null, true);
    }

    if (
        file.fieldname === "resume" &&
        file.mimetype === "application/pdf"
    ) {
        return callbackFunc(null, true);
    }

    callbackFunc(new Error("Invalid file type!"), false);
};

// Multer Configuration
const upload = multer({

    storage: storage,

    limits: {
        fileSize: 2 * 1024 * 1024
    },

    fileFilter: fileFilter

});

// Upload Middleware
export const uploadUserFiles = upload.fields([
    { name: "profileimage", maxCount: 1 },
    { name: "resume", maxCount: 1 }
]);

export default upload;
