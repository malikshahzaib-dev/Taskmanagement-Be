import express, { NextFunction, Response, Request } from "express";
import Task from "../models/taskModel";
import catchasync from "../utils/catchAsync";
import authMiddleware from "../middleware/authMiddleware";
import AppError from "../utils/appError";
import Team from "../models/teamModel";

const taskRouter = express.Router();

/* =============================================== */
/* Get Tasks By Team */
/* =============================================== */

taskRouter.get(
  "/",
  authMiddleware,
  catchasync(async (req: Request, res: Response, next: NextFunction) => {

    const { teamId } = req.query;

    if (!teamId) {
      if (req.user?.role === "Organization Admin") {
        const teams = await Team.find({ organizationId: req.user.organizationId });
        const teamIds = teams.map((t) => t._id);
        const tasks = await Task.find({ teamId: { $in: teamIds } })
          .populate("assignTo", "fullName email")
          .populate("teamId", "teamName");

        return res.send({
          message: "Organization tasks fetched successfully",
          tasks,
        });
      }

      return res.status(400).send({
        message: "teamId is required",
      });
    }

    const tasks = await Task.find({ teamId })
      .populate("assignTo", "fullName email");

    res.send({
      message: "tasks fetched successfully",
      tasks,
    });
  })
);
   

///////////////////////////////   ///////////////////////////////
//////////////////////////////////////////////////////////////
//////////////////////////////////////////////////////////////


taskRouter.get(
  "/my-tasks",
  authMiddleware,
  catchasync(async (req: Request, res: Response, next: NextFunction) => {

    const tasks = await Task.find({ assignTo: req.user?.id })
      .populate("teamId", "name")
      .populate("createdBy","fullName email")
      .populate("assignTo", "fullName email");

    res.send({
      message: "tasks fetched successfully",
      tasks,
    });
  })
);

/* =============================================== */
/* Create Task */
/* =============================================== */

taskRouter.post(
  "/",
  authMiddleware,
  catchasync(async (req: Request, res: Response, next: NextFunction) => {

    const { name, status, assignTo, deadLine, teamId } = req.body;


    const team = await Team.findById(teamId).populate("members", "fullName");
    
    if (!team) {
      return res.status(404).send({
        message: "Team not found",
      });
    }

    // Check if assignTo user is a member of the team
    const isMember = team.members.some(member => member._id.toString() === assignTo);
    if (!isMember) {
      return res.status(400).send({
        message: "Assigned user is not a member of this team",
      });
    }
    
    if (req.user?.role !== "Organization Admin") {
      return res.status(403).send({
        message: "Only Organization Admin can create task",
      });
    }

    if (!name || !assignTo || !deadLine || !teamId) {
      return res.status(400).send({
        message: "Please provide all required fields",
      });
    }

    const createdTask = await Task.create({
      name,
      status: status || "Todo",
      createdBy: req.user?.id,
      assignTo,
      deadLine,
      teamId,
    });

    res.status(201).send({
      message: "Task created successfully",
      createdTask,
    });
  })
);

/* =============================================== */
/* Get Task By ID */
/* =============================================== */

taskRouter.get(
  "/:id",
  authMiddleware,
  catchasync(async (req: Request, res: Response, next: NextFunction) => {
      const id = req.params.id;
      console.log(id,"id");
    const task = await Task.findById(id)
      .populate("assignTo", "fullName email");

    if (!task) {
      return next(new AppError("Task not found", 404));
    }

    res.send({
      message: "task found",
      task,
    });
  })
);

/* =============================================== */
/* Update Task */
/* =============================================== */

taskRouter.patch(
  "/:id",
  authMiddleware,
  catchasync(async (req: Request, res: Response, next: NextFunction) => {

    const { name, status, assignTo, deadLine } = req.body;

    if (
      req.user?.role !== "Organization Admin"
    ) {
      return res.status(403).send({
        message: "Only Organization Admin can update task",
      });
    }
    
    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      { name, status, assignTo, deadLine },
      { new: true }
    );

    if (!updatedTask) {
      return next(new AppError("Task not found", 404));
    }

    res.send({
      message: "task updated successfully",
      updatedTask,
    });
  })
);

/* =============================================== */
/* Update Task Status */
/* =============================================== */

taskRouter.patch(
  "/:id/status",
  authMiddleware,
  catchasync(async (req: Request, res: Response, next: NextFunction) => {

    const { status } = req.body;

    const task = await Task.findById(req.params.id);

    if (!task) {
      return next(new AppError("Task not found", 404));
    }

    if (
      req.user?.role === "Member" &&
      task.assignTo?.toString() !== req.user?.id.toString()
    ) {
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
  })
);

/* =============================================== */
/* Delete Task */
/* =============================================== */

taskRouter.delete(
  "/:id",
  authMiddleware,
  catchasync(async (req: Request, res: Response, next: NextFunction) => {

    if (
      req.user?.role !== "Organization Admin") {
      return res.status(403).send({
        message: "Only Organization Admin can delete task",
      });
    }

    const deletedTask = await Task.findByIdAndDelete(req.params.id);

    if (!deletedTask) {
      return next(new AppError("Task not found", 404));
    }

    res.send({
      message: "task deleted successfully",
      deletedTask,
    });
  })
);

export default taskRouter;
