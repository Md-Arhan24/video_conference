import  { useState } from 'react'
import withAuth from '../utils/withAuth'
import IconButton from "@mui/material/IconButton";
import RestoreIcon from '@mui/icons-material/Restore';
import LogoutIcon from '@mui/icons-material/Logout';
import { Route, useNavigate } from 'react-router-dom';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import * as React from "react";

export const Home = () => {
  const navigate = useNavigate();
  const [meetcode,setMeetcode] = useState("");
  const {addToHistory} = React.useContext(AuthContext);
  let handleLogout = async () => {
      localStorage.removeItem("token");
      navigate('/auth');
  }

  let join = async () => {
    await addToHistory(meetcode);
    navigate(`/${meetcode}`);
  }

  React.useEffect(()=>{
      try{
        let token = localStorage.getItem("token");
        if(token == null){
          navigate('/auth');
        }
      }catch(e){
        console.log(e);
      }
  },[])
  return (
    <div className='nav-bar' >
       <div className="nav" style={{display:"flex",justifyContent:"space-between",paddingInline:"10px",marginTop:"10px"}}>
        <h2>APNA VIDEO CALL</h2>
      <div className="history">
        <IconButton onClick={() => {navigate('/history')}}>
          <RestoreIcon/>
          <p>HISTORY</p>
        </IconButton>
        <IconButton  onClick={handleLogout}>
          <LogoutIcon/>
           <p>LOG OUT</p>
        </IconButton>
      </div>
       </div>
       <div className="main" style={{height:"90vh",width:"100vw",display:"flex",justifyContent:"space-around",alignItems:"center"}}>
        <div className="left">
            <p style={{fontSize:"large",marginBottom:"5px"}}>Cover a distance by apna video call! Join Now</p>
           <TextField id="outlined-basic" label="Outlined" variant="outlined" value={meetcode} onChange={e => setMeetcode(e.target.value)} /><br></br>
             <Button variant="contained" onClick={join} style={{marginTop:"10px"}}>
            Connect
          </Button>
        </div>
        <div className="right">
          <img src="/logo.svg" alt="img" style={{height:"50vh",width:"auto",borderRadius:"10px"}}/>
        </div>
      </div>
    </div>
  )
}

export default withAuth(Home);
