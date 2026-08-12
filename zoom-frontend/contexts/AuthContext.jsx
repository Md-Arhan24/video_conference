import { Children, createContext, useContext, useState } from "react";
import axios from 'axios';
import { useNavigate } from "react-router-dom";



export const AuthContext = createContext({});

const client = axios.create({
    baseURL:"https://video-conference-backend-nv1y.onrender.com/api/user"
});

export const AuthProvider = ({children}) => {
    const authContext = useContext(AuthContext);
     const router = useNavigate();

    const[username,setUsername] = useState(authContext);

    const handleRegister = async (name,username,password) => {
        try{
            let req = await client.post('/register',{
                name:name,
                username:username,
                password:password
            });
            
            return req.data.message;
        }catch(e){
            throw e;
        }
    }

    const handleLogin = async(username,password) => {
        try{
            let req = await client.post('/login',{
                username:username,
                password:password
            });

            if(req.status == 201){
                localStorage.setItem('token',req.data.token);
                localStorage.setItem('name',username);
            }
            return req.data.message;



        }catch(e){
            throw e;
        }
    }

    const getUserHistory = async () => {
       
        try{
            let history = await client.post('/get_all_activity',{
                params:{
                    token: localStorage.getItem("token"),
                }
            });
            return history;
        }catch(e){
            throw e;
        }
    }

    const addToHistory = async (meetcode) => {
        
        try{
            let meet = await client.post('/add_to_activity',{
                token: localStorage.getItem("token"),
                meet_code:meetcode,
            });
            return meet;
        }catch(e){
            throw e;
        }
    }

  
    const data = {
        username,setUsername,handleRegister,handleLogin,getUserHistory,addToHistory
    }

    return(
        <AuthContext.Provider value={data}>
            {children}
        </AuthContext.Provider>
    )


}