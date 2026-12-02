import mongoose from "mongoose";

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    profileimage: {
        type: String,
        required: true
    },

    resume: {
        type: String,
        required: true
    },

    imagePublicId: String,

    resumePublicId: String

}, { timestamps: true });

const User = mongoose.model("User", userSchema);

export default User;