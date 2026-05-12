import express, { NextFunction, Request, Response } from "express";
import Organization from "../models/organizationModel";
import authMiddleware from "../middleware/authMiddleware";
import catchasync from "../utils/catchAsync";
import AppError from "../utils/appError";

const organizationRouter = express.Router();

organizationRouter.get(
  "/",
  authMiddleware,
  catchasync(async (req: Request, res: Response, next: NextFunction) => {
    const allOrganizations = await Organization.find();
    res.send(allOrganizations);
  }),
);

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

organizationRouter.get(
  "/:id",
  authMiddleware,
  catchasync(async (req: Request, res: Response, next: NextFunction) => {
    const id = req.params.id;

    const foundOrganization = await Organization.findById(id);
    if (!foundOrganization) {
      return next(new AppError("Organization not found", 404));
    }
    res.send({ message: "Found organization successfull", foundOrganization });
  }),
);

organizationRouter.patch(
  "/:id",
  catchasync(async (req: Request, res: Response, next: NextFunction) => {
    const id = req.params.id;
    const { name } = req.body;

    const foundOorganization = await Organization.findById(id);
    if (!foundOorganization) {
      return next(new AppError("Organization not found", 404));
    }

    if (req.user?.role !== "Organization Admin") {
      return res.send(
        new AppError(
          "Only Organization admin can update organization infromation",
          404,
        ),
      );
    }

    const updatedOrganization = await Organization.findByIdAndUpdate(
      id,
      { name },
      { new: true },
    );
    res.send({
      message: "Organization Updated successfully",
      success: true,
      updatedOrganization,
    });
  }),
);

organizationRouter.delete(
  "/:id",
  authMiddleware,
  catchasync(async (req: Request, res: Response, next: NextFunction) => {
    const id = req.params.id;
    const foundOrganization = await Organization.findById(id);
    if (!foundOrganization) {
      return next(new AppError("Organization not found", 404));
    }

    if (req.user?.role !== "admin") {
      return next(new AppError("Only Admin can delete this Organization", 404));
    }
    const deletedOrganizaionn = await Organization.findByIdAndDelete(id);
    res.send({
      message: "Organization Deleted Successfully",
      success: true,
      deletedOrganizaionn,
    });
  }),
);

export default organizationRouter;
