const Problem = require("../models/problem")
const User = require("../models/user");
const Submission = require("../models/Submission")
const {getLanguageById,submitBatch} = require("../utils/ProblemUtility")

const submitCode = async(req,res)=>{
     try{
         const userId = req.result._id;
         const problemId = req.params.id;

         const{code,language} = req.body;

         if(!userId || !problemId || !code || !language)
            return res.status(400).send("Some field missing")

         // fetch the problem from the database
         const problem = await Problem.findById(problemId);

         if(!problem)
            return res.status(404).send("Problem not found")

         const languageId = getLanguageById(language);

         if(!languageId)
            return res.status(400).send("Unsupported language")

         // pehle submission store karo (pending)
         const submittedResult = await Submission.create({
             userId,
             problemId,
             code,
             language,
             status : 'pending',
             testCasesTotal:problem.hiddenTestCases.length
         })

         const submissions = problem.hiddenTestCases.map((testcase) => ({
            source_code: code,
            language_id: languageId,
            stdin: testcase.input,
            expected_output: testcase.output,
         }));

         // OneCompiler se results seedha aa jaate hain, token ki zarurat nahi
         const testResult = await submitBatch(submissions);

         let testCasesPassed = 0;
         let runtime = 0;
         let memory = 0;
         let status = 'accepted';
         let errorMessage = null;

         for(const test of testResult){
            if(test.passed){
               testCasesPassed++;
               runtime += parseFloat(test.executionTime) || 0;// ms -> seconds
            }
            else if(test.stderr || test.exception){
               status = 'error'
               errorMessage = test.stderr || test.exception
            }
            else{
               status = 'wrong'
            }
         }

         // Result ko database mein update karo
         submittedResult.status = status;
         submittedResult.testCasesPassed = testCasesPassed;
         submittedResult.errorMessage = errorMessage;
         submittedResult.runtime = runtime;
         submittedResult.memory  = memory;

         await submittedResult.save();

         
        // ProblemId ko insert karenge userSchema ke problemSolved mein if it is not present there
        
        // req.result == user Information

        const alreadySolved = req.result.problemSolved.some(id => id.toString() === problemId);

        if(status === 'accepted' && !alreadySolved){
        req.result.problemSolved.push(problemId);
        await req.result.save();
        }

         res.status(201).send(submittedResult)
     }
     catch(err){
       res.status(500).send("Internal Server Error"+err);
     }
}

const runCode = async(req,res)=>{
     try{
         const userId = req.result._id;
         const problemId = req.params.id;

         const{code,language} = req.body;

         if(!userId || !problemId || !code || !language)
            return res.status(400).send("Some field missing")

         // fetch the problem from the database
         const problem = await Problem.findById(problemId);

         if(!problem)
            return res.status(404).send("Problem not found")

         const languageId = getLanguageById(language);

         if(!languageId)
            return res.status(400).send("Unsupported language")
         

         const submissions = problem.visibleTestCases.map((testcase) => ({
            source_code: code,
            language_id: languageId,
            stdin: testcase.input,
            expected_output: testcase.output,
         }));

         // OneCompiler se results seedha aa jaate hain, token ki zarurat nahi
         const testResult = await submitBatch(submissions);


         res.status(201).send(testResult)
     }
     catch(err){
       res.status(500).send("Internal Server Error"+err);
     }
}

module.exports = {submitCode,runCode};