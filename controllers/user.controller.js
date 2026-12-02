import User from "../models/user.model.js";
import cloudinary from "../config/cloudinary.js";
import fs from "fs/promises";


// CREATE USER
export const addUser = async (req, res) => {

    let imageResult;
    let resumeResult;
    let saved = false;

    try {

        const { name, email } = req.body;

        if (!req.files?.profileimage || !req.files?.resume) {
            return res.status(400).send("Please upload both files");
        }

        const profileImage = req.files.profileimage[0];
        const resume = req.files.resume[0];

        // Upload Profile Image
        imageResult = await cloudinary.uploader.upload(
            `uploads/${profileImage.filename}`,
            {
                resource_type: "auto"
            }
        );

        // Upload Resume
        resumeResult = await cloudinary.uploader.upload(
            `uploads/${resume.filename}`,
            {
                resource_type: "auto"
            }
        );

        // Save User in MongoDB
        await User.create({
            name,
            email,
            profileimage: imageResult.secure_url,
            resume: resumeResult.secure_url,
            imagePublicId: imageResult.public_id,
            resumePublicId: resumeResult.public_id
        });

        saved = true;

        res.redirect("/users");

    } catch (error) {

        console.log(error);

        if (!saved) {

            if (imageResult) {
                await cloudinary.uploader.destroy(imageResult.public_id);
            }

            if (resumeResult) {
                await cloudinary.uploader.destroy(resumeResult.public_id);
            }

        }

        res.status(500).send("User Creation Failed");

    } finally {

        if (req.files) {

            for (const field of Object.values(req.files)) {

                for (const file of field) {
                    await fs.unlink(file.path).catch(() => {});
                }

            }

        }

    }

};


// READ ALL USERS
export const getUsers = async (req, res) => {

    try {

        const users = await User.find();

        res.render("users", { users });

    } catch (error) {

        console.log(error);
        res.status(500).send("Unable to Fetch Users");

    }

};


// READ SINGLE USER
export const getSingleUser = async (req, res) => {

    try {

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).send("User Not Found");
        }

        res.render("edit", { user });

    } catch (error) {

        console.log(error);
        res.status(500).send("Unable to Fetch User");

    }

};


// UPDATE USER
export const updateUser = async (req, res) => {

    let imageResult;
    let resumeResult;
    let saved = false;

    try {

        const { name, email } = req.body;

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).send("User Not Found");
        }

        // Store Old Public IDs
        const oldImagePublicId = user.imagePublicId;
        const oldResumePublicId = user.resumePublicId;

        user.name = name;
        user.email = email;

        // Upload New Profile Image
        if (req.files?.profileimage) {

            const profileImage = req.files.profileimage[0];

            imageResult = await cloudinary.uploader.upload(
                `uploads/${profileImage.filename}`,
                {
                    resource_type: "auto"
                }
            );

            user.profileimage = imageResult.secure_url;
            user.imagePublicId = imageResult.public_id;

        }

        // Upload New Resume
        if (req.files?.resume) {

            const resume = req.files.resume[0];

            resumeResult = await cloudinary.uploader.upload(
                `uploads/${resume.filename}`,
                {
                    resource_type: "auto"
                }
            );

            user.resume = resumeResult.secure_url;
            user.resumePublicId = resumeResult.public_id;

        }

        // Save Updated User
        await user.save();

        saved = true;

        // Delete Previous Profile Image
        if (imageResult && oldImagePublicId) {

            await cloudinary.uploader.destroy(oldImagePublicId, {
                resource_type: "image"
            });

        }

        // Delete Previous Resume
        if (resumeResult && oldResumePublicId) {

            await cloudinary.uploader.destroy(oldResumePublicId, {
                resource_type: "raw"
            });

        }

        res.redirect("/users");

    } catch (error) {

        console.log(error);

        if (!saved) {

            if (imageResult) {
                await cloudinary.uploader.destroy(imageResult.public_id, {
                    resource_type: "image"
                });
            }

            if (resumeResult) {
                await cloudinary.uploader.destroy(resumeResult.public_id, {
                    resource_type: "raw"
                });
            }

        }

        res.status(500).send("User Update Failed");

    } finally {

        // Delete Local Temporary Files
        if (req.files) {

            for (const field of Object.values(req.files)) {

                for (const file of field) {
                    await fs.unlink(file.path).catch(() => {});
                }

            }

        }

    }

};


// DELETE USER
export const deleteUser = async (req, res) => {

    try {

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).send("User Not Found");
        }

        // Delete Profile Image from Cloudinary
        if (user.imagePublicId) {

            await cloudinary.uploader.destroy(user.imagePublicId, {
                resource_type: "image"
            });

        }

        // Delete Resume from Cloudinary
        if (user.resumePublicId) {

            await cloudinary.uploader.destroy(user.resumePublicId, {
                resource_type: "raw"
            });

        }

        // Delete User from MongoDB
        await User.findByIdAndDelete(req.params.id);

        res.redirect("/users");

    } catch (error) {

        console.log(error);
        res.status(500).send("User Delete Failed");

    }

};