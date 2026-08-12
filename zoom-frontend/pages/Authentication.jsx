import * as React from "react";
import Avatar from "@mui/material/Avatar";
import Button from "@mui/material/Button";
import CssBaseline from "@mui/material/CssBaseline";
import TextField from "@mui/material/TextField";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import Link from "@mui/material/Link";
import Paper from "@mui/material/Paper";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Typography from "@mui/material/Typography";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { AuthContext } from "../contexts/AuthContext";
import Snackbar from "@mui/material/Snackbar";
import HomeIcon from '@mui/icons-material/Home';
import { useNavigate } from "react-router-dom";
import IconButton from "@mui/material/IconButton";

// TODO remove, this demo shouldn't need to reset the theme.

const defaultTheme = createTheme();

export default function Authentication() {

  const[username,setusername] = React.useState();
  const[name,setname] = React.useState();
  const[password,setPassword] = React.useState();
  const[msg,setMsg] = React.useState();
  const[open,setOpen] = React.useState(false);
  const[err,setError] = React.useState();
  const navigate = useNavigate();

  const {handleRegister,handleLogin} = React.useContext(AuthContext);

  const[formstate,setformstate] = React.useState(0);

  let handleAuth = async () => {
      try{
        if(formstate === 0){
          let res = await handleLogin(username,password);
          console.log(res);
          setMsg(res);
           setPassword("");
          setusername("");
          setformstate(0);
          navigate('/home');
          
          
        }else{
          //sing up
          let res = await handleRegister(name,username,password);
          console.log(res);
          setMsg(res);
          setPassword("");
          setusername("");
          setformstate(0);
          navigate('/home');
        }

      }catch(e){
         const errMessage = e.response?.data?.message || "Something went wrong";
        console.log(errMessage); // "user already exists"
        setError(errMessage);
        setMsg(errMessage);

      }
      setOpen(true);
      setTimeout(() => {
        setOpen(false);
        setError("");
      }, 5000);
  }

  return (
    
    <ThemeProvider theme={defaultTheme}>
      <IconButton onClick={() => {navigate('/')}} style={{position:"absolute",top:"10px",left:"10px"}}>
        <HomeIcon/>
      </IconButton>
      
      <Grid container component="main" sx={{ height: "100vh",width:"100vw"}}>
        <CssBaseline />
        <Grid item xs={12} sm={8} md={5} component={Paper} elevation={6} square sx={{width:"100vw"}}>
          <Box
            sx={{
              my: 8,
              mx: 4,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <Avatar sx={{ m: 1, bgcolor: "secondary.main" }}>
              <LockOutlinedIcon />
            </Avatar>
            <div>
               <Button
                type="button"
                sx={{ mt: 3, mb: 2 }}
                variant={formstate === 0 ? "contained" : ""} onClick={() => {setformstate(0)}}
              >
                Sign In
              </Button>
              <Button
                type="button"
                sx={{ mt: 3, mb: 2 }}
                variant={formstate === 1 ? "contained" : ""} onClick={() => {setformstate(1)}}
              >
                Sign Up
              </Button>
            </div>
            
            <Box
              component="form"
              noValidate
              sx={{ mt: 1 }}
            >
             {formstate === 1 ?  <TextField
                margin="normal"
                required
                fullWidth
                id="name"
                label="name"
                name="name"
                value={name}
                onChange={(e) => {setname(e.target.value)}}
              /> : <></>}
              <TextField
                margin="normal"
                required
                fullWidth
                id="email"
                label="username"
                name="username"
                autoComplete="username"
                 onChange={(e) => {setusername(e.target.value)}}
                 value={username}
                autoFocus
              />
              <TextField
                margin="normal"
                required
                fullWidth
                name="password"
                label="Password"
                type="password"
                id="password"
                value={password}
                 onChange={(e) => {setPassword(e.target.value)}}
                autoComplete="current-password"
              />
              <FormControlLabel
                control={<Checkbox value="remember" color="primary" />}
                label="Remember me"
              />
              <p style={{color:"red"}}>{err}</p>
              <Button
                type="button"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2 }}
                onClick={handleAuth}
              >
              {formstate === 0? "Login " : "Register"}
              </Button>
              <Grid container>
                <Grid item>
                  <Link href="#" variant="body2">
                    {"Don't have an account? Sign Up"}
                  </Link>
                </Grid>
              </Grid>
            </Box>
          </Box>
        </Grid>
      </Grid>

      <Snackbar open={open} autoHideDuration={4000} value={msg} message={msg} style={{color:"white"}}>
        
      </Snackbar>
    </ThemeProvider>
  );
}
