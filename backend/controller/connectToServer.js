const {Server} = require('socket.io');

module.exports.connectToServer = (server) => {

    let connections = {};
    let msg = {};
    let timeOnline = {};

    const io = new Server(server,{
        cors:{
            origin:'*',
            methods:['GET','POST'],
            allowedHeaders:["*"],
            credentials:true
        }
    });
    io.on('connection',(socket) => {
        // console.log('connected 1',socket.id);

        //join
        socket.on('join-call',(path) => {
            console.log("connected to socket");

            //check the path of a user there in connections object or not
            if(connections[path] === undefined){
                //assign an empty object
                connections[path] = [];
            }
            connections[path].push(socket.id);

            timeOnline[path] = new Date();

            //tell all users on specific path that new user has join
            for(let a = 0; a < connections[path].length;a++){
                io.to(connections[path][a]).emit('user-join',socket.id,connections[path]);
            }

            //displaying msg to the new user join , (current user )
            if(msg[path] != undefined){
                for(let a = 0;a < msg[path].length;a++){
                    io.to(socket.id).emit('chat-msg',msg[path][a]['data'],msg[path][a]['sender'],msg[path][a]['socketIdSender']);
                }
            }

        })

        //signal to user
        socket.on('signal',(sender_id,sender_msg) => {
            socket.to(sender_id).emit('signal',socket.id,sender_msg);
        })

        //message
        socket.on('chat-msg',(data,sender) => {

            //now if a user make a new message , this is how we handle

            //convert the object into array 
            const [matchingRoom,found] = Object.entries(connections)
            .reduce(([room,isFound],[roomKey,roomValue]) => {

                //if he is not in room , but roomvalue includes current user id , then return roomvalue
                if(!isFound && roomValue.includes(socket.id)){
                    return [roomKey,true];
                }
                return [roomKey,isFound];
            },['',false]);

            //if user is found, then add all messages
            if(found){
                if(msg[matchingRoom] == undefined){
                    msg[matchingRoom] = [];
                }
                msg[matchingRoom].push({'sender':sender,'data':data,'socketIdSender':socket.id});

                //t check
                // console.log("message",matchingRoom,':',sender,data);

                connections[matchingRoom].forEach(user => {
                    io.to(user).emit('chat-msg',data,sender,socket.id);
                    
                });
            }


        })

        //disconnect
        socket.on('disconnect', () => {

            //calculate the time it has online
            const time = Math.abs(timeOnline[socket.id] - new Date());
            var key;
            for(const [k,v] of JSON.parse(JSON.stringify(Object.entries(connections)))){

                //serach for curr user key
                for(let a = 0; a < v.length;a++){
                    if(v[a] == socket.id){
                        key = k;

                        //notify all users of smae room that a user left
                        for(let i = 0;i < connections[key].length;i++){
                            io.to(connections[key][i]).emit('user-left',socket.id);
                        }
                        var idx = connections[key].indexOf(socket.id);
                        connections[key].splice(idx,1);

                        if(connections[key].length == 0){
                            delete connections[key];
                        }
                    }
                }

            }

        })
    })
    return io;
}
