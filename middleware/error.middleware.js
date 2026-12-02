import multer from "multer";

const errorMiddleware = (error, req, res, next) => {

    console.log(error);

    if (error instanceof multer.MulterError) {

        return res.status(400).json({
            success: false,
            message: error.message
        });

    }

    if (error.code === 11000) {

        return res.status(409).json({
            success: false,
            message: "Email already exists"
        });

    }

    return res.status(500).json({
        success: false,
        message: error.message || "Internal Server Error"
    });

};

export default errorMiddleware;
