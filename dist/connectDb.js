"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const connectDb = () => {
    try {
        mongoose_1.default.connect("mongodb://localhost:27017/taskmanagement-db");
        console.log("mongodb is connect ");
    }
    catch (err) {
        console.error("error to connect mongodb");
    }
};
exports.default = connectDb;
