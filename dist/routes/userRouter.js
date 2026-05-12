"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const userModel_1 = __importDefault(require("../models/userModel"));
const catchAsync_1 = __importDefault(require("../utils/catchAsync"));
const userRouter = express_1.default.Router();
/* =============================================== */
/* All Users*/
/* =============================================== */
userRouter.get("/", (0, catchAsync_1.default)(async (req, res, next) => {
    const users = await userModel_1.default.find();
    res.send(users);
}));
/* =============================================== */
/* Get User By Id */
/* =============================================== */
userRouter.get("/:id", (0, catchAsync_1.default)(async (req, res, next) => {
    const id = req.params.id;
    const foundUserById = await userModel_1.default.findById(id);
    console.log(foundUserById, "founded user ");
    if (!foundUserById) {
        return res.send("User not found");
    }
    res.send({ message: "founded user by id", foundUserById });
}));
/* =============================================== */
/* Update User */
/* =============================================== */
userRouter.patch("/:id", (0, catchAsync_1.default)(async (req, res, next) => {
    const id = req.params.id;
    const data = req.body;
    const foundUserById = await userModel_1.default.findById(id);
    if (!foundUserById) {
        return res.send("User not found");
    }
    const updatedUser = await userModel_1.default.findByIdAndUpdate(id, data, { new: true });
    res.send({ message: "user updated successfully", updatedUser });
}));
/* =============================================== */
/* Delete User */
/* =============================================== */
userRouter.delete("/:id", (0, catchAsync_1.default)(async (req, res, next) => {
    const id = req.params.id;
    const foundUserById = await userModel_1.default.findById(id);
    if (!foundUserById) {
        return res.send("User not found");
    }
    const deletedUser = await userModel_1.default.findByIdAndDelete(id);
    res.send(deletedUser);
}));
userRouter.get("/users/find-by-email", async (req, res) => {
    const { email } = req.query;
    const user = await userModel_1.default.findOne({ email });
    if (!user) {
        return res.json({
            success: false,
            message: "User not found"
        });
    }
    res.json({
        success: true,
        user: {
            _id: user._id,
            name: user.fullName,
            email: user.email
        }
    });
});
exports.default = userRouter;
