import express from "express"
import authRouter from "../routes/authRouter.js"
import organizationRouter from "../routes/organizationRouter.js"
import teamRouter from "../routes/teamRouter.js"
import userRouter from "../routes/userRouter.js"
import taskRouter from "../routes/taskRouter.js"
import invitationRouter from "../routes/invitationRouter.js"

const router = express.Router()


router.use("/auth",authRouter),
router.use("/organizations",organizationRouter)
router.use("/teams",teamRouter)
router.use("/users",userRouter)
router.use("/tasks",taskRouter)
router.use("/invitations",invitationRouter)


export default router