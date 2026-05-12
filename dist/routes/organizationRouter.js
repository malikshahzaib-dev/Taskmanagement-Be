"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const organizationModel_1 = __importDefault(require("../models/organizationModel"));
const authMiddleware_1 = __importDefault(require("../middleware/authMiddleware"));
const catchAsync_1 = __importDefault(require("../utils/catchAsync"));
const appError_1 = __importDefault(require("../utils/appError"));
const organizationRouter = express_1.default.Router();
organizationRouter.get("/", authMiddleware_1.default, (0, catchAsync_1.default)(async (req, res, next) => {
    const allOrganizations = await organizationModel_1.default.find();
    res.send(allOrganizations);
}));
// organizationRouter.post(
//   "/",
//   authMiddleware,
//   catchasync(async (req: Request, res: Response, next: NextFunction) => {
//     const userId = req.user?.id;
//     const { name, createdAt } = req.body;
//     const foundOrganization = await Organization.findOne({ owner: userId ,name});
//     if (foundOrganization) {
//       return next(new AppError("Organization already Exists", 409));
//     }
//     if (req.user?.role !== "Organization Admin") {
//       return next(
//         new AppError("only Organization admin can create organization", 404),
//       );
//     }
//     const createdOrganization = await Organization.create({
//       organizationName,
//       owner: userId,
//     });
//     res.send({
//       message: "Organization  created successfully",
//       success: true,
//       createdOrganization,
//     });
//   }),
// );
organizationRouter.get("/:id", authMiddleware_1.default, (0, catchAsync_1.default)(async (req, res, next) => {
    const id = req.params.id;
    const foundOrganization = await organizationModel_1.default.findById(id);
    if (!foundOrganization) {
        return next(new appError_1.default("Organization not found", 404));
    }
    res.send({ message: "Found organization successfull", foundOrganization });
}));
organizationRouter.patch("/:id", (0, catchAsync_1.default)(async (req, res, next) => {
    const id = req.params.id;
    const { name } = req.body;
    const foundOorganization = await organizationModel_1.default.findById(id);
    if (!foundOorganization) {
        return next(new appError_1.default("Organization not found", 404));
    }
    if (req.user?.role !== "Organization Admin") {
        return res.send(new appError_1.default("Only Organization admin can update organization infromation", 404));
    }
    const updatedOrganization = await organizationModel_1.default.findByIdAndUpdate(id, { name }, { new: true });
    res.send({
        message: "Organization Updated successfully",
        success: true,
        updatedOrganization,
    });
}));
organizationRouter.delete("/:id", authMiddleware_1.default, (0, catchAsync_1.default)(async (req, res, next) => {
    const id = req.params.id;
    const foundOrganization = await organizationModel_1.default.findById(id);
    if (!foundOrganization) {
        return next(new appError_1.default("Organization not found", 404));
    }
    if (req.user?.role !== "admin") {
        return next(new appError_1.default("Only Admin can delete this Organization", 404));
    }
    const deletedOrganizaionn = await organizationModel_1.default.findByIdAndDelete(id);
    res.send({
        message: "Organization Deleted Successfully",
        success: true,
        deletedOrganizaionn,
    });
}));
exports.default = organizationRouter;
