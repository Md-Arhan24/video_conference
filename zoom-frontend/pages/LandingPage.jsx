import React from 'react'
import '../src/App.css';
import {Link, useNavigate} from 'react-router-dom';
import { Route } from 'react-router-dom';

export const LandingPage = () => {
  let navigate = useNavigate();

  let nav = () =>{
    navigate('/auth');
  }

  return (
    <div className="landingPageContainer">
       <nav>
            <div className='nav-heading'>Apna Video Call</div>
            <div className='nav-links'>
                <p onClick={() => {navigate('/dkdk')}} style={{cursor:"pointer"}}>Join As Guest</p>
                <p onClick={nav} style={{cursor:"pointer"}}>Register</p>
                {/* seo optimized */}
                <div role='button' onClick={nav} style={{cursor:"pointer"}}>
                    <p>Login</p>
                </div>
            </div>
       </nav>

       <div className="landingPageMain">
        <div>
          <p className='main-head'> <span className='yellow'>Connect</span> with your Loved Ones</p>
          <p>Cover a distance by apna video call</p>
          <div role='button' style={{cursor:"pointer"}}>
           <Link to={'/auth'} className='link' > Get Started</Link>
          </div>
        </div>
        <div> <img src="/mobile.png" alt="mobile"/></div>
       </div>
    </div>
  )
}
