const {Schema, default: mongoose} = require('mongoose');

const userSchme = new Schema({
    name:{
        type:String,
        required:true,
    },
    username:{
        type:String,
        required:true,
        unique:true,
    },
    password:{
        type:String,
        require:true
    },
    token:{
        type:String
    }
});

const User = mongoose.model("User",userSchme);

module.exports = {User};