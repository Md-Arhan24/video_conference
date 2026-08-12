const {User} = require('../models/user_model');
const httpStatus = require('http-status');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const {Meeting} = require('../models/meeting');



const register = async (req,res) => {

    const {name,username,password} = req.body;
  
    try{
        const check = await User.findOne({username});
       

        if(check){
            return res.status(409).json({message:"user already exists"});
        }

        const hashPassword = await bcrypt.hash(password,10);
        const newUser = new User({
            name:name,
            username:username,
            password:hashPassword
        });

        await newUser.save();
        return res.status(201).json({message:"user created successfully"});
    }catch(e){
        res.status(500).json({message:`error occured ${e}`});
    }
}

const login = async (req,res) => {
    const {username,password} = req.body;

    if(!username || !password){
            return res.json({message:"please provide details"});
        }
    try{
        const user = await User.findOne({username});

        if(!user){
            return res.status(500).json({message:"user is not found"});
        }

        let match = await bcrypt.compare(password,user.password);

        if(match){
            let token = await crypto.randomBytes(20).toString('hex');
            user.token = token;
            await user.save();
            return res.status(201).json({token:token,message:"login successfully"});
        }
        return res.status(301).json({message:"password is worng"});
        

    }catch(e){
        return res.status(500).json({message:`some thing went wrong ${e}`});

    }
}

const getUserHistory = async (req,res) => {
    const token = req.body;
    // console.log(token.params.token);
    try{
        let user = await User.findOne({token:token.params.token});
        let meet = await Meeting.find({user_id:user.username});
        res.json(meet);
        
    }catch(e){
        res.json({message:"some thing went wrong"});
    }
}

const addToHistory = async (req,res) => {
  
    const {token,meet_code} = req.body;
    try{
        const user = await User.findOne({token:token});

        const meeting = new Meeting({
            user_id:user.username,
            meeting_code:meet_code
        });
   
       await meeting.save();
       res.status(201).json({message:"meeting added successfully"});
    }catch(e){
        res.status(501).json({message:"Some Thing went Wrong"});
    }
}

module.exports = {register,login,addToHistory,getUserHistory};