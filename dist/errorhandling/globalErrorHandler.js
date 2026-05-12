"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const globalErrorHandler = (err, req, res, next) => {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || "error";
    return res.status(err.statusCode).json({
        status: err.status,
        message: err.message || "something went wrong"
    });
};
exports.default = globalErrorHandler;
