const redisClient = require("../config/redis")
const User = require("../models/user")
const validate = require("../utils/validator")
const bcrypt = require("bcrypt")
const jwt = require('jsonwebtoken')
const Submission = require("../models/Submission")

const register = async(req,res)=>{
    try{
        // Validate the data
        validate(req.body);

        const{firstName,emailId,password} = req.body;

        req.body.password = await bcrypt.hash(password,10);
        req.body.role = 'user';   // user se role kabhi accept nahi karna

        const user = await User.create(req.body);
        const token = jwt.sign({_id:user._id,emailId:emailId , role:user.role},process.env.JWT_KEY,{expiresIn:60*60});
        res.cookie('token',token,{maxAge: 60*60*1000});
        res.status(201).send("User Registered Successfully")
    }
    catch(err){
      res.status(400).send("Error:"+err);
    }
}


const login = async(req,res) =>{
    try{
        const {emailId,password} = req.body;

        if(!emailId)
            throw new Error("Invalid Credentials");
        if(!password)
            throw new Error("Invalid Credentials");

        const user = await User.findOne({emailId});

        if(!user)   // email database mein nahi hai
            throw new Error("Invalid Credentials");

        const match = await bcrypt.compare(password,user.password);

        if(!match)
            throw new Error("Invalid Credentials");

        const token = jwt.sign({_id:user._id,emailId:emailId ,role:user.role},process.env.JWT_KEY,{expiresIn:60*60});
        res.cookie('token',token,{maxAge: 60*60*1000});
        res.status(200).send("Logged In Successfully")
    }
    catch(err){
        res.status(401).send("Error:" +err);
    }
}


const logout = async(req,res) =>{
    try{
        const{token} = req.cookies;

        if(!token)   // cookie hi nahi hai
            return res.status(400).send("Already logged out");

        const payload = jwt.decode(token);

        if(!payload)   // token invalid hai, decode null deta hai
            return res.status(400).send("Invalid token");

        // Token add kar dung Redis ke blocklist
        await redisClient.set(`token:${token}`,'Blocked');
        await redisClient.expireAt(`token:${token}`,payload.exp);

        // Cookies ko clear kar dena.....
        res.cookie("token",null,{expires: new Date(Date.now())});
        res.send("Logged Out Succesfully")
    }
    catch(err){
       res.status(503).send("Error:"+err)
    }
}


const adminRegister = async(req,res)=>{
    try{
        // Validate the data
        validate(req.body);

        const{firstName,emailId,password} = req.body;

        req.body.password = await bcrypt.hash(password,10);

        const user = await User.create(req.body);
        const token = jwt.sign({_id:user._id,emailId:emailId , role:user.role},process.env.JWT_KEY,{expiresIn:60*60});
        res.cookie('token',token,{maxAge: 60*60*1000});
        res.status(201).send("User Registered Successfully")
    }
    catch(err){
      res.status(400).send("Error:"+err);
    }
}

const delteProfile = async(req,res)=>{
    try{
      const userId = req.result._id;

      // UserSchema delete
      await User.findByIdAndDelete(userId);

      // Submission se bhi delete karo
      // await Submission.deleteMany({userId});

      res.status(200).send("Deleted Successfully");
    }
    catch(err){
      res.status(500).send("Internal Server Error!")
    }
}

module.exports = {register,login,logout,adminRegister,delteProfile};