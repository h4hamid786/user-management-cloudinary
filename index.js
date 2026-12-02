import express from "express";
import dotenv from "dotenv";
import fs from "fs";

import connectDB from "./config/db.js";
import userRoutes from "./routes/user.route.js";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 3000;


// Connect MongoDB
connectDB();


// Create uploads folder if it does not exist
if (!fs.existsSync("./uploads")) {
    fs.mkdirSync("./uploads");
}


// Middleware
app.use(express.json());

app.use(express.urlencoded({ extended: true }));


// EJS Configuration
app.set("view engine", "ejs");

app.get("/",(req,res)=>{
    res.render("form");
})
// Routes
app.use("/", userRoutes);


// Multer Error Handling
app.use((error, req, res, next) => {

    if (error instanceof Error) {

        return res.status(400).send(error.message);

    }

    next(error);

});


// Server
app.listen(PORT, () => {

    console.log(`Server is running at port: ${PORT}`);

});