import { useState } from "react";
import { Route, BrowserRouter as Rotuer, Routes } from "react-router-dom";
import "./App.css";
import { LandingPage } from "../pages/LandingPage";
import Authentication from "../pages/Authentication";
import { AuthProvider } from "../contexts/AuthContext";
import { VideoMeet } from "../pages/VideoMeet";
import { Home } from "../pages/Home";
import History from "../pages/History";

function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <Rotuer>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<LandingPage />}></Route>
            <Route path="/auth" element={<Authentication />} />
            <Route path='/:url' element={<VideoMeet/>} />
            <Route path='/home' element={<Home/>} />
            <Route path='/history' element={<History/>} />
          </Routes>
        </AuthProvider>
      </Rotuer>
    </>
  );
}

export default App;
