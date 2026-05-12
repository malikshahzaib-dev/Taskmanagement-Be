"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const teamModel_1 = __importDefault(require("../models/teamModel"));
const authMiddleware_1 = __importDefault(require("../middleware/authMiddleware"));
const catchAsync_1 = __importDefault(require("../utils/catchAsync"));
const appError_1 = __importDefault(require("../utils/appError"));
const teamRouter = express_1.default.Router();
teamRouter.get("/", authMiddleware_1.default, (0, catchAsync_1.default)(async (req, res) => {
    const userId = req.user.id;
    const organizationId = req.user.organizationId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    console.log(organizationId, "orgId");
    const allTeams = await teamModel_1.default.find({
        createdBy: userId,
        organizationId: organizationId,
    }).skip(skip).limit(limit).sort({ createdAt: -1 });
    const totalTeams = await teamModel_1.default.countDocuments({
        createdBy: userId,
        organizationId: organizationId
    });
    res.status(200).json({
        success: true,
        message: "Teams created by this user",
        pagination: {
            currentPage: page,
            pageLimit: limit,
            totalTeeams: totalTeams,
            totalPages: Math.ceil(totalTeams / limit)
        },
        teams: allTeams,
        totalPages: Math.ceil(totalTeams / limit)
    });
}));
teamRouter.post("/", authMiddleware_1.default, (0, catchAsync_1.default)(async (req, res, next) => {
    const { teamName, members } = req.body;
    if (req.user?.role !== "Organization Admin") {
        return next(new appError_1.default("Only Organization Admin can create team", 403));
    }
    const existingTeam = await teamModel_1.default.findOne({
        teamName,
        organizationId: req.user?.organizationId,
    });
    if (existingTeam) {
        return next(new appError_1.default("Team already exists in this organization", 409));
    }
    const createdTeam = await teamModel_1.default.create({
        teamName,
        organizationId: req.user?.organizationId,
        createdBy: req.user?._id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // auto expiry
    });
    res.send({
        success: true,
        message: "Team Created Successfully",
        team: createdTeam,
    });
}));
// teamRouter.post("/:id/add-member", authMiddleware,catchasync(async (req:Request, res:Response,next:NextFunction) => {
//    const { email } = req.body;
//   const team = await Team.findById(req.params.id);
//   if (!team) {
//      return res.status(404).json({
//        message: "Team not found"
//      });
//    }
//    team.members.push(email);
//    await team.save();
//    res.json({
//      message: "Member added successfully",
//      team
//    });
// }));
teamRouter.get("/:id", authMiddleware_1.default, (0, catchAsync_1.default)(async (req, res, next) => {
    const team = await teamModel_1.default.findById(req.params.id)
        .populate("members", "fullName email");
    if (!team) {
        return next(new appError_1.default("Team not found", 404));
    }
    res.send({
        success: true,
        team: team,
    });
}));
teamRouter.patch("/:id", authMiddleware_1.default, (0, catchAsync_1.default)(async (req, res, next) => {
    const { teamName } = req.body;
    if (req.user?.role !== "Organization Admin") {
        return next(new appError_1.default("Only Organization Admin can update team", 403));
    }
    const updatedTeam = await teamModel_1.default.findByIdAndUpdate(req.params.id, { teamName }, { new: true });
    if (!updatedTeam) {
        return next(new appError_1.default("Team not found", 404));
    }
    res.send({
        success: true,
        message: "Team updated successfully",
        team: updatedTeam,
    });
}));
teamRouter.delete("/:id", authMiddleware_1.default, (0, catchAsync_1.default)(async (req, res, next) => {
    if (req.user?.role !== "Organization Admin") {
        return next(new appError_1.default("Only Organization Admin can delete team", 403));
    }
    const deletedTeam = await teamModel_1.default.findByIdAndDelete(req.params.id);
    if (!deletedTeam) {
        return next(new appError_1.default("Team not found", 404));
    }
    res.send({
        success: true,
        message: "Team deleted successfully",
        deletedTeam
    });
}));
exports.default = teamRouter;
