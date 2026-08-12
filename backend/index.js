const express = require('express');
const dotenv = require('dotenv').config();
const mongoose = require('mongoose');
const {Server} = require('socket.io');
const {createServer} = require("node:http");
const {connectToServer} = require('./controller/connectToServer');
const cors = require('cors');

const app = express();
const server = createServer(app);
const io = connectToServer(server);
const userRoute = require('./routes/user_route');


const port = process.env.PORT || 8000;

//middlewares
app.use(cors());
app.use(express.json({limit:"40kb"}));
app.use(express.urlencoded({limit:"40kb",extended:true}));
app.use('/api/user',userRoute);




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
    console.log("error occured",e);
})
server.listen(port,() => {
    console.log(`server started at port ${port}...`);
})