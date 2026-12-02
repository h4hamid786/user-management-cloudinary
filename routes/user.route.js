import express from "express";
import multer from "multer";
import path from "path";

import {
    addUser,
    getUsers,
    getSingleUser,
    updateUser,
    deleteUser
} from "../controllers/user.controller.js";

const router = express.Router();


// Multer DiskStorage
const storage = multer.diskStorage({

    destination: (req, file, callbackFunc) => {

        callbackFunc(null, "./uploads");

    },

    filename: (req, file, callbackFunc) => {

        const newFileName = Date.now() + path.extname(file.originalname);

        callbackFunc(null, newFileName);

    }

});


// File Filter
const fileFilter = (req, file, callbackFunc) => {

    if (
        file.mimetype.startsWith("image/") ||
        file.mimetype === "application/pdf"
    ) {

        callbackFunc(null, true);

    } else {

        callbackFunc(new Error("Only images and PDF files are allowed!"), false);

    }

};


// Multer Configuration
const upload = multer({

    storage: storage,

    limits: {
        fileSize: 1024 * 1024 * 2
    },

    fileFilter: fileFilter

});


// CREATE
router.post(
    "/add-user",
    upload.fields([
        { name: "profileimage", maxCount: 1 },
        { name: "resume", maxCount: 1 }
    ]),
    addUser
);


// READ ALL
router.get("/users", getUsers);


// READ SINGLE
router.get("/edit-user/:id", getSingleUser);


// UPDATE
router.post(
    "/update-user/:id",
    upload.fields([
        { name: "profileimage", maxCount: 1 },
        { name: "resume", maxCount: 1 }
    ]),
    updateUser
);


// DELETE
router.post("/delete-user/:id", deleteUser);


export default router;