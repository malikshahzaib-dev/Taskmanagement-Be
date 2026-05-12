"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
const cors_1 = __importDefault(require("cors"));
const globalErrorHandler_1 = __importDefault(require("./errorhandling/globalErrorHandler"));
const route_1 = __importDefault(require("./router/route"));
const connectDb_1 = __importDefault(require("./connectDb"));
const app = (0, express_1.default)();
dotenv_1.default.config();
app.use(express_1.default.json());
(0, connectDb_1.default)();
app.use((0, cors_1.default)());
app.use("/api", route_1.default);
app.get("/", (req, res) => {
    res.send("server is running");
});
app.use((req, res, next) => {
    const error = new Error("Route not found");
    res.status(404);
    next(error);
});
app.use(globalErrorHandler_1.default);
app.listen(5000, () => {
    console.log("server is running on port : 5000");
});
