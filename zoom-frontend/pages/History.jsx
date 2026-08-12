import React from 'react'
import { AuthContext } from '../contexts/AuthContext'
import { useContext } from 'react'
import { useState } from 'react';
import { useEffect } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

const History = () => {
    const {getUserHistory} = useContext(AuthContext);

    const [meeting,setMeeting] = useState([]);

    useEffect(() => {
        async function getHistory(){
            try{
                let data = await getUserHistory();
                console.log(data.data);
                setMeeting(Array.isArray(data) ? data : []);
                setMeeting(data.data);
                console.log(meeting);
            }catch(e){
                console.log(e);
            }
        }
        getHistory();
    },[]);

    let FormData = (date) => {
        date = new Date(date);
        let d = date.getDate().toString().padStart(2,"0");
        let m = (date.getMonth()+1).toString().padStart(2,"0");
        let da = date.getFullYear();

        return `${d}/${m}/${da}`;
    }
  return (
   
    <div style={{display:"flex",flexDirection:"column",margin:"20px"}}>
        <h1 style={{textAlign:"center"}}>MEETING HISTORY</h1>
     
       {meeting.map((ele,idx) => (
        <>
         
         <div key={idx}className="box" style={{border:"1px solid black",marginTop:"10px"}}>
                <h4>USER ID : {ele.user_id}</h4>
                <p>DATE : {FormData(ele.date)}</p>
                <p>MEETING CODE : {ele.meeting_code}</p>

         </div>
        </>
       ))}
        
    </div>
  )
}

export default History