"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const taskModel_1 = __importDefault(require("../models/taskModel"));
const catchAsync_1 = __importDefault(require("../utils/catchAsync"));
const authMiddleware_1 = __importDefault(require("../middleware/authMiddleware"));
const appError_1 = __importDefault(require("../utils/appError"));
const taskRouter = express_1.default.Router();
/* =============================================== */
/* Get Tasks By Team */
/* =============================================== */
taskRouter.get("/", authMiddleware_1.default, (0, catchAsync_1.default)(async (req, res, next) => {
    const { teamId } = req.query;
    if (!teamId) {
        return res.status(400).send({
            message: "teamId is required",
        });
    }
    const tasks = await taskModel_1.default.find({ team: teamId })
        .populate("assignTo", "fullName email");
    res.send({
        message: "tasks fetched successfully",
        tasks,
    });
}));
/* =============================================== */
/* Create Task */
/* =============================================== */
taskRouter.post("/", authMiddleware_1.default, (0, catchAsync_1.default)(async (req, res, next) => {
    const { name, status, assignTo, deadLine, team } = req.body;
    if (req.user?.role !== "Organization Admin") {
        return res.status(403).send({
            message: "Only Organization Admin can create task",
        });
    }
    if (!name || !assignTo || !deadLine || !team) {
        return res.status(400).send({
            message: "Please provide all required fields",
        });
    }
    const createdTask = await taskModel_1.default.create({
        name,
        status: status || "Todo",
        createdBy: req.user?.id,
        assignTo,
        deadLine,
        team,
    });
    res.status(201).send({
        message: "Task created successfully",
        createdTask,
    });
}));
/* =============================================== */
/* Get Task By ID */
/* =============================================== */
taskRouter.get("/:id", authMiddleware_1.default, (0, catchAsync_1.default)(async (req, res, next) => {
    const task = await taskModel_1.default.findById(req.params.id)
        .populate("assignTo", "fullName email");
    if (!task) {
        return next(new appError_1.default("Task not found", 404));
    }
    res.send({
        message: "task found",
        task,
    });
}));
/* =============================================== */
/* Update Task */
/* =============================================== */
taskRouter.patch("/:id", authMiddleware_1.default, (0, catchAsync_1.default)(async (req, res, next) => {
    const { name, status, assignTo, deadLine } = req.body;
    if (req.user?.role !== "Organization Admin") {
        return res.status(403).send({
            message: "Only manager or admin can update task",
        });
    }
    const updatedTask = await taskModel_1.default.findByIdAndUpdate(req.params.id, { name, status, assignTo, deadLine }, { new: true });
    if (!updatedTask) {
        return next(new appError_1.default("Task not found", 404));
    }
    res.send({
        message: "task updated successfully",
        updatedTask,
    });
}));
/* =============================================== */
/* Update Task Status */
/* =============================================== */
taskRouter.patch("/:id/status", authMiddleware_1.default, (0, catchAsync_1.default)(async (req, res, next) => {
    const { status } = req.body;
    const task = await taskModel_1.default.findById(req.params.id);
    if (!task) {
        return next(new appError_1.default("Task not found", 404));
    }
    if (req.user?.role === "member" &&
        task.assignTo.toString() !== req.user?.id) {
        return res.status(403).send({
            message: "You can only update your assigned task",
        });
    }
    task.status = status;
    await task.save();
    res.send({
        message: "task status updated",
        task,
    });
}));
/* =============================================== */
/* Delete Task */
/* =============================================== */
taskRouter.delete("/:id", authMiddleware_1.default, (0, catchAsync_1.default)(async (req, res, next) => {
    if (req.user?.role !== "Organization Admin") {
        return res.status(403).send({
            message: "Only admin or manager can delete task",
        });
    }
    const deletedTask = await taskModel_1.default.findByIdAndDelete(req.params.id);
    if (!deletedTask) {
        return next(new appError_1.default("Task not found", 404));
    }
    res.send({
        message: "task deleted successfully",
        deletedTask,
    });
}));
exports.default = taskRouter;
