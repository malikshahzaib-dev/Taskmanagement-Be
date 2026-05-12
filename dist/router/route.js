"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const authRouter_1 = __importDefault(require("../routes/authRouter"));
const userRouter_1 = __importDefault(require("../routes/userRouter"));
const taskRouter_1 = __importDefault(require("../routes/taskRouter"));
const organizationRouter_1 = __importDefault(require("../routes/organizationRouter"));
const teamRouter_1 = __importDefault(require("../routes/teamRouter"));
const invitationRouter_1 = __importDefault(require("../routes/invitationRouter"));
const router = express_1.default.Router();
router.use("/auth", authRouter_1.default),
    router.use("/organizations", organizationRouter_1.default);
router.use("/teams", teamRouter_1.default);
router.use("/users", userRouter_1.default);
router.use("/tasks", taskRouter_1.default);
router.use("/invitations", invitationRouter_1.default);
exports.default = router;
