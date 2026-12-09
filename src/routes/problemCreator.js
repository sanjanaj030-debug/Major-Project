 const express = require('express');
 const problemRouter = express.Router();
 const adminMiddleware = require("../middleware/adminMiddleware")
 const userMiddleware  = require("../middleware/userMiddleware")
 const {createProblem ,updateProblem , deleteProblem , getProblemById , getAllProblem , solvedAllProblembyUser , submittedProblem}= require("../controllers/userProblem")
 // Create
problemRouter.post("/create",adminMiddleware,createProblem);
//  // update
 problemRouter.put("/update/:id",adminMiddleware,updateProblem);
//  // delete the problem
 problemRouter.delete("/delete/:id",adminMiddleware,deleteProblem);

//  // above three works for admin



//  // fetch
 problemRouter.get("/problemById/:id",userMiddleware,getProblemById);
//  // All problem
 problemRouter.get("/getAllProblem",userMiddleware,getAllProblem);
//  // problem jo user ne ki h
 problemRouter.get("/problemSolvedByUser",userMiddleware,solvedAllProblembyUser);
 problemRouter.get("/submittedProblem/:pid",userMiddleware,submittedProblem);


 module.exports = problemRouter;