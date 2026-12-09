const mongoose = require('mongoose')
const Schema = mongoose.Schema;

const SubmissionSchema = new Schema({
    userId:{
        type: Schema.Types.ObjectId,
        ref:'User',
        required: true
    },
    problemId:{
        type: Schema.Types.ObjectId,
        ref:'problem',
        required: true
    },
    code:{
        type: String,
        required: true
    },
    language:{
        type: String,
        required: true,
        enum:['javascript','python','cpp','java','c','typescript']
    },
    status:{
        type: String,
        enum:['pending','accepted','wrong','error'],
        default:'pending'
    },
    runtime:{  // milisecond
        type:Number,
        default:0
    },
    memory:{ // kb
        type:Number,
        default:0
    },
    errorMessage:{
        type: String,
        default:''
    },
    testCasesPassed:{
        type:Number,
        default:0
    },
    testCasesTotal:{
        type:Number,
        default:0
    }
},{
    timestamps: true
});


SubmissionSchema.index({userId:1,problemId:1});


const Submission = mongoose.model('Submission',SubmissionSchema);
module.exports = Submission;

