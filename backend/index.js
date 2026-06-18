const express = require('express');
const dotenv = require('dotenv').config();
const mongoose = require('mongoose');
const app = express();



const port = 8000 || process.env.PORT;


app.get('/',(req,res) => {
    res.send("home");
})


//connect to db
async function connect(){
    await mongoose.connect(process.env.uri);
}

connect().
then(() => {
    console.log(`database connected successfully...`);
})
.catch((e) => {
    console.log("error occured");
})
app.listen(port,() => {
    console.log(`server started at port ${port}...`);
})