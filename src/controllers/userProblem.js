const Problem = require("../models/problem");
const Submission = require("../models/Submission");
const User = require("../models/user");
const { getLanguageById, submitBatch } = require("../utils/ProblemUtility");

const createProblem = async (req, res) => {
  const { visibleTestCases, referenceSolution } = req.body;

  try {
    for (const { language, completeCode } of referenceSolution) {
      const languageId = getLanguageById(language);
      if (!languageId) {
        return res.status(400).send(`Unsupported language: ${language}`);
      }

      const submissions = visibleTestCases.map((testcase) => ({
        source_code: completeCode,
        language_id: languageId,
        stdin: testcase.input,
        expected_output: testcase.output,
      }));

      const submitResult = await submitBatch(submissions);

      const failed = submitResult.find((r) => !r.passed);
      if (failed) {
        return res.status(400).json({
          error: `Reference solution failed for ${language}`,
          stdout: failed.stdout,
          stderr: failed.stderr,
          exception: failed.exception,
        });
      }
    }

    await Problem.create({
      ...req.body,
      problemCreator: req.result._id,
    });

    res.status(201).send("Problem Saved Successfully");
  } catch (err) {
    res.status(400).send("Error: " + err.message);
  }
};


const updateProblem = async (req, res) =>{
   const {id} = req.params;
   const { visibleTestCases, referenceSolution } = req.body;
   try{
     if(!id){
       return res.status(400).send("Missing Id Field")
     }
     
    const DsaProblem = await Problem.findById(id);
    if(!DsaProblem){
      return res.status(404).send("ID is not present in server");
    }

     for (const { language, completeCode } of referenceSolution){
          const languageId = getLanguageById(language);
          if (!languageId) {
            return res.status(400).send(`Unsupported language: ${language}`);
          }
          const submissions = visibleTestCases.map((testcase) => ({
             source_code: completeCode,
             language_id: languageId,
             stdin: testcase.input,
             expected_output: testcase.output,
      }));

      const submitResult = await submitBatch(submissions);

      const failed = submitResult.find((r) => !r.passed);
      if (failed) {
        return res.status(400).json({
          error: `Reference solution failed for ${language}`,
          stdout: failed.stdout,
          stderr: failed.stderr,
          exception: failed.exception,
        });
      }
     }

    const newProblem = await Problem.findByIdAndUpdate(id,{...req.body},{runValidators:true,new:true});
        res.status(200).send(newProblem);

   }
   catch(err){
       res.status(500).send("Error:"+err);
   }
}


const  deleteProblem = async (req, res) =>{
    const {id} = req.params;
    try{
       if(!id){
       return res.status(400).send("Missing Id Field")
       }

       const deletedProblem = await Problem.findByIdAndDelete(id);
       if(!deletedProblem){
          return res.status(400).send("Problem is Missing")
       }

       res.status(200).send("Successfully Deleted");
    }
    catch(err){
       res.status(404).send("Error:"+err)
    }
}

const getProblemById = async (req, res) =>{
   const {id} = req.params;
   try{
      if(!id){
       return res.status(400).send("Id is Missing")
       }
       const getProblem = await Problem.findById(id).select('title description difficulty tags visibleTestCases startCode')
        if(!getProblem){
          return res.status(400).send("Problem is Missing")
       }
       res.status(200).send(getProblem)

   }
   catch(err){
       res.status(404).send("Error:"+err)
   }
}

const getAllProblem = async(req,res) =>{
     try{
       const getProblem = await Problem.find({}).select('_id title difficulty tags');

       if(getProblem.length==0){
         return res.status(400).send("Problem is Missing")
       }

       res.status(200).send(getProblem)
     }
     catch(err){
         res.status(404).send("Error:"+err);
     }
}

const solvedAllProblembyUser = async(req,res) =>{
   try{
    // const count = req.result.problemSolved.length;
    // res.status(200).send(count);
      const userId = req.result._id;
      const user = await User.findById(userId).populate({
      path: "problemSolved",
      select: "_id title difficulty tags"
     });

    res.status(200).send(user.problemSolved);
   
   }
   catch(err){
    console.log(err);
    res.status(500).send("Server Error!")
   }
}

const submittedProblem = async(req,res) =>{
  try{
     const userId = req.result._id;
     const problemId = req.params.pid;

    const ans = await Submission.find({userId,problemId});
    if(ans.length==0)
      return res.status(200).send("No Submission is present");
    res.status(200).send(ans);
  }
  catch(err){
    res.status(500).send("Internal Server Error!");
  }
}



module.exports = { createProblem , updateProblem , deleteProblem , getProblemById , getAllProblem ,solvedAllProblembyUser , submittedProblem};