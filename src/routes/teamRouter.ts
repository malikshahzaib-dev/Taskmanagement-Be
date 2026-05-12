import express, { NextFunction, Request, Response } from "express";
import Team from "../models/teamModel";
import authMiddleware from "../middleware/authMiddleware";
import catchasync from "../utils/catchAsync";
import AppError from "../utils/appError";
import User from "../models/userModel";

const teamRouter = express.Router();

teamRouter.get(
  "/",
  authMiddleware,
  catchasync(async(req: any, res: Response, ) => {
    const userId = req.user.id;
    const organizationId = req.user.organizationId;

    const page = parseInt(req.query.page as string) || 1
    const limit = parseInt(req.query.limit as string) || 10

    const skip = (page - 1) * limit

    console.log(organizationId,"orgId")
     
   
    const allTeams = await Team.find({
      createdBy: userId,
     // organizationId: organizationId,
    }).skip(skip).limit(limit).sort({createdAt:-1});

    const totalTeams = await Team.countDocuments({
      createdBy:userId,
     // organizationId: organizationId,
    })

    res.status(200).json({
      success: true,
      message: "Teams created by this user",
      pagination:{
      currentPage:page,
      pageLimit:limit,  
      totalTeeams:totalTeams,
      totalPages:Math.ceil(totalTeams/limit)

      },
      teams: allTeams,
      totalPages: Math.ceil(totalTeams / limit)
    });
  })  
);


/////////////////////////////////////////////////////////////////////
//////////////////////////////////////////////////////////////////////
////////////////////////////////////////////////////////////////////
teamRouter.post(
  "/",
  authMiddleware,
  catchasync(async (req: Request, res: Response, next: NextFunction) => {
    const { teamName ,members} = req.body;

   

    if (req.user?.role !== "Organization Admin") {
      return next(new AppError("Only Organization Admin can create team", 403));
    }

    const existingTeam = await Team.findOne({
      teamName,
      organizationId: req.user?.organizationId,
    });

    if (existingTeam) {
      return next(
        new AppError("Team already exists in this organization", 409),
      );
    }

    const createdTeam = await Team.create({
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
  }),
);





/////////////////////////////////////////////////////
/////////////////////////////////////////////////////
/////////////////////////////////////////////////////



teamRouter.get(
  "/:id",
  authMiddleware,
  catchasync(async (req: Request, res: Response, next: NextFunction) => {
    const id = req.params.id
   const team = await Team.findById(id)
  .populate("members", "fullName email");

    if (!team) {
      return next(new AppError("Team not found", 404));
    }

    res.send({
      success: true,
      team: team,
    });
  }),
);



teamRouter.patch(
  "/:id",
  authMiddleware,
  catchasync(async (req: Request, res: Response, next: NextFunction) => {
    const { teamName } = req.body
    const id = req.params.id

    if (req.user?.role !== "Organization Admin") {
      return next(new AppError("Only Organization Admin can update team", 403));
    }

    const updatedTeam = await Team.findByIdAndUpdate(
      id,
      { teamName },
      { new: true },
    );

    if (!updatedTeam) {
      return next(new AppError("Team not found", 404));
    }

    res.send({
      success: true,
      message: "Team updated successfully",
      team: updatedTeam,
    });
  }),
);



///////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////

  

teamRouter.delete(
  "/:id",
  authMiddleware,
  catchasync(async (req: Request, res: Response, next: NextFunction) => {
    const id = req.params.id
    if (req.user?.role !== "Organization Admin") {
      return next(new AppError("Only Organization Admin can delete team", 403));
    }

    const deletedTeam = await Team.findByIdAndDelete(id);

    if (!deletedTeam) {
      return next(new AppError("Team not found", 404));
    }

    res.send({
      success: true,
      message: "Team deleted successfully",
      deletedTeam
    });
  }),
);

export default teamRouter;
