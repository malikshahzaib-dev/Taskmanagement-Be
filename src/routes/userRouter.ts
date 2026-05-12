import express, { NextFunction, Request, Response } from "express";
import User from "../models/userModel";
import catchasync from "../utils/catchAsync";
const userRouter = express.Router();

/* =============================================== */
/* All Users*/
/* =============================================== */

userRouter.get(
  "/",
  catchasync(async (req: Request, res: Response, next: NextFunction) => {
    const users = await User.find();
    res.send(users);
  }),
);
  



/* =============================================== */
/*  User By Email*/
/* =============================================== */


userRouter.get("/users/find-by-email", async (req, res) => {

  const { email } = req.query;

  const user = await User.findOne({ email });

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

/* =============================================== */
/* Get User By Id */
/* =============================================== */

userRouter.get(
  "/:id",
  catchasync(async (req: Request, res: Response, next: NextFunction) => {
    const id = req.params.id;
    const foundUserById = await User.findById(id);
    console.log(foundUserById, "founded user ");
    if (!foundUserById) {
      return res.send("User not found");
    }
    res.send({ message: "founded user by id", foundUserById });
  }),
);

/* =============================================== */
/* Update User */
/* =============================================== */

userRouter.patch(
  "/:id",
  catchasync(async (req: Request, res: Response, next: NextFunction) => {
    const id = req.params.id;
    const data = req.body;

    const foundUserById = await User.findById(id);
    if (!foundUserById) {
      return res.send("User not found");
    }
    const updatedUser = await User.findByIdAndUpdate(id, data, { new: true });
    res.send({ message: "user updated successfully", updatedUser });
  }),
);

/* =============================================== */
/* Delete User */
/* =============================================== */

userRouter.delete(
  "/:id",
  catchasync(async (req: Request, res: Response, next: NextFunction) => {
    const id = req.params.id;

    const foundUserById = await User.findById(id);
    if (!foundUserById) {
      return res.send("User not found");
    }
    const deletedUser = await User.findByIdAndDelete(id);
    res.send(deletedUser);
  }),
);



export default userRouter;
