import React, { use, useEffect, useRef, useState } from "react";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import { width } from "@mui/system";
import "../src/VideoMeet.css";
import io from "socket.io-client";
import CallEndIcon from "@mui/icons-material/CallEnd";
import MessageIcon from "@mui/icons-material/Message";
import ScreenShareIcon from "@mui/icons-material/ScreenShare";
import IconButton from "@mui/material/IconButton";
import VideocamOffIcon from "@mui/icons-material/VideocamOff";
import VideocamIcon from "@mui/icons-material/Videocam";
import MicOffIcon from "@mui/icons-material/MicOff";
import MicIcon from "@mui/icons-material/Mic";
import StopScreenShareIcon from "@mui/icons-material/StopScreenShare";
import Badge from "@mui/material/Badge";
import { Router, Route, useNavigate } from "react-router-dom";

//to store url
const url = {};
const server_url = "https://video-conference-backend-nv1y.onrender.com/";

//to connect one of the server
let connections = {};
const peerConfigConnections = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

//done a huge mistake that i used sokcetRef instead of sokcetIdmy.lets solve it later.

export const VideoMeet = () => {
  //useRef() - value wont change when rerender
  var socketRef = useRef();
  //my id - should not change.
  let socketIdMy = useRef();

  //my video
  let localVideoRef = useRef();

  //cheking for permission (check is that device camera is access by another app or not )
  let [videoAvl, setVideoAvl] = useState(true);
  let [audioAvl, setAudioAvl] = useState(true);

  //video is on or not
  let [video, setVideo] = useState(true);
  let [audio, setAudio] = useState();

  //screen shared or not
  let [screen, setScreen] = useState();

  //for notification
  let [showModel, setShowModel] = useState(false);

  //screen sharing
  let [screenAvl, setScreenAvl] = useState();

  //messages
  let [messages, setMessages] = useState([]);

  let [message, setMessage] = useState();

  //count of new message
  let [newMsg, setNewMsg] = useState(0);

  //if any one login with guest then ask user name
  let [askUserName, setAskUserName] = useState(true);

  //if the above one is true then ask
  let [username, setUserName] = useState(localStorage.getItem("name"));

  //to handle problem of asyunc nature of usesate
  const videoRef = useRef([]); //created a list
  //coolection of videos
  let [videos, setVideos] = useState([]);

  //useNavigate
  let navigate = useNavigate();

  const getPermission = async () => {
    //get video permission
    try {
      let videoP = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoP) {
        // videoAvl = true;
        setVideoAvl(true);
      } else {
        setVideoAvl(false);
      }

      //get audio permissions
      let audioP = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (audioP) {
        setAudioAvl(true);
      } else {
        setAudioAvl(true);
      }

      //check if user want to share the screen, here we wont require permission, just want to know which screen to share
      if (navigator.mediaDevices.getDisplayMedia) {
        setScreenAvl(true);
      } else {
        setScreenAvl(false);
      }

      //if any video or audio is coming
      if (videoAvl || audioAvl) {
        let mediaStream = await navigator.mediaDevices.getUserMedia({
          video: videoAvl,
          audio: audioAvl,
        });

        if (mediaStream) {
          window.localStream = mediaStream;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = mediaStream;
          }
        }
      }
    } catch (e) {
      console.log(e);
    }
  };

  //to notify we have access the client media and doing changes in media
  let userMediaSuccess = (stream) => {
    try {
      //first stop all the tracks(camer,mic ,screen share) of current media
      window.localStream.getTracks().forEach((track) => track.stop());
    } catch (e) {
      console.log(e);
    }

    //set local steam as coming steam
    window.localStream = stream;
    //make the srcobject to stream.
    localVideoRef.current.srcObject = stream;

    //now generat the offer, so that another ones can accept it
    for (let id in connections) {
      if (id == socketIdMy.current) continue;

      //add the steam
      // connections[id].addStream(window.localStream);
      window.localStream.getTracks().forEach((track) => {
        connections[id].addTrack(track, window.localStream);
      });

      connections[id]
        .createOffer()
        .then((description) => {
          connections[id]
            .setLocalDescription(description)
            .then(() => {
              //emit the singal evel from current user
              socketIdMy.current.emit(
                "signal",
                id,
                JSON.stringify({ sdp: connections[id].localDescription }),
              );
            })
            .catch((e) => console.log(e));
        })
        .catch((e) => console.log(e));
    }

    //listening to track , and execute when any track is ended.
    stream.getTracks().forEach(
      (track) =>
        (track.onended = () => {
          //make the audio and video as false.
          setAudio(false);
          setVideo(false);

          try {
            //stop every track of current object
            let track = localVideoRef.current.srcObject().getTracks();
            track.forEach((t) => t.stop());
          } catch (e) {
            console.log(e);
          }
          //black silence
         window.localStream = new MediaStream([balck(), silent()]);
          //make the user stream to blacksilence.
          localVideoRef.current.srcObject = window.localStream;
        }),
    );
  };
  //todo - take the message got from server
  let gotMessageFromServer = (fromId, message) => {
    //first let parse the json message to js bject
    let msg = JSON.parse(message);
    //if some is sending
    if (socketIdMy.current != fromId) {
      //read the offer
      if (msg.sdp) {
        //session description came then
        //set remote description for sender
        connections[fromId]
          .setRemoteDescription(new RTCSessionDescription(msg.sdp))
          .then(() => {
            //now lets send answer
            if (msg.sdp.type == "offer") {
              //if session description type is offer, then set the local descirption
              connections[fromId]
                .createAnswer()
                .then((description) => {
                  connections[fromId]
                    .setLocalDescription(description)
                    .then(() => {
                      //emti the signal in return to offer, whcih called as answer
                      socketRef.current.emit(
                        "signal",
                        fromId,
                        JSON.stringify({
                          sdp: connections[fromId].localDescription,
                        }),
                      );
                    })
                    .catch((e) => console.log(e));
                })
                .catch((e) => console.log(e));
            }
          })
          .catch((e) => console.log(e));
      }

      if (msg.ice) {
        //if this is the first candidate then
        connections[fromId]
          .addIceCandidate(new RTCIceCandidate(msg.ice))
          .catch((e) => console.log(e));
      }
    }
  };

  //todo - adding message
  let addMessage = (data, sender, socketIdSender) => {
    setMessages((prev) => [...prev, { data: data, sender: sender }]);

    if (socketIdSender != socketRef.current) {
      setNewMsg((newMsg) => newMsg + 1);
    }
  };

  let connectToServer = async () => {
    //connect to server for listent the events
    socketRef.current = io.connect(server_url, { secure: false });

    //waiting for singal event to occur to execute got message
    socketRef.current.on("signal", gotMessageFromServer); //does signal will execute in handshake or it need to be called.

    //when connect evetn came
    socketRef.current.on("connect", () => {
      //client emity join call event
      socketRef.current.emit("join-call", window.location.href);

      //make current id as my id
      // socketRef.current = socketRef.current.id;
      socketRef.current.on("chat-msg", addMessage);

      //user left, remove his id.
      socketRef.current.on("user-left", (id) => {
        setVideos((videos) => videos.filter((video) => video.socketId !== id));
      });

      //user join, build peer to peer connection.
      socketRef.current.on("user-join", (id, client) => {
        client.forEach((socketListId) => {
          //here we establish a p2p connection
          connections[socketListId] = new RTCPeerConnection(
            peerConfigConnections,
          );

          //when establish ,the use ice - interactivity connective establishment protocol to send the data
          connections[socketListId].onicecandidate = (event) => {
            //we got the event obj from cadidate
            if (event.candidate != null) {
              //now emit event of signal with socket id and json format {"ice":"candidtae"}..... json.stringify is used to conver the object to json.
              socketRef.current.emit(
                "signal",
                socketListId,
                JSON.stringify({ ice: event.candidate }),
              );
            }
          };

          //if the client has multile stream such as screen share, video etc then we are seding them as one stream rather then mutiple.
          connections[socketListId].ontrack = (event) => {
            const stream = event.streams[0];
            setVideos((prevVideos) => {
              const exists = prevVideos.some(
                (v) => v.socketId === socketListId,
              );
              const updated = exists
                ? prevVideos.map((v) =>
                    v.socketId === socketListId ? { ...v, stream } : v,
                  )
                : [
                    ...prevVideos,
                    {
                      socketId: socketListId,
                      stream,
                      autoplay: true,
                      playsinline: true,
                    },
                  ];
              videoRef.current = updated;
              return updated;
            });
          };

          //if the local stema is not null
          // if (window.localStream != undefined && window.localStream != null) {
          //   ///then we add it to connectison steam
          //   connections[socketListId].addStream(window.localStream);
          // } else {
          //   //we write logic for black scrre, when video is not playing - called as balck silence.
          //   //add silent() in media stream
          //   let blacksilence = (...args) =>
          //     new MediaStream([balck(...args), silent()]);
          //   //set the local stream to black silence
          //   window.localStream = blacksilence;
          //   //make the user stream to blacksilence.
          //   connections[socketListId].addStream(window.localStream);
          //   if (window.localStream) {
          //     window.localStream.getTracks().forEach((track) => {
          //       connections[socketListId].addTrack(track, window.localStream);
          //     });
          //   } else {
          //     let blacksilence = (...args) =>
          //       new MediaStream([balck(...args), silent()]);
          //     window.localStream = blacksilence;
          //     window.localStream.getTracks().forEach((track) => {
          //       connections[socketListId].addTrack(track, window.localStream);
          //     });
          //   }
          // }

          if (window.localStream) {
            window.localStream.getTracks().forEach((track) => {
              connections[socketListId].addTrack(track, window.localStream);
            });
          } else {
           window.localStream = new MediaStream([balck(), silent()]);
            window.localStream.getTracks().forEach((track) => {
              connections[socketListId].addTrack(track, window.localStream);
            });
          }
        });

        //now lets add others steam
        if (id === socketRef.current.id) {
          for (let id2 in connections) {
            if (id2 === socketRef.current.id) continue;

            //else try adding
            try {
              window.localStream.getTracks().forEach((track) => {
                connections[id2].addTrack(track, window.localStream);
              });
            } catch (e) {}
            //create an offer : In WebRTC applications (like a Zoom clone using Socket.io), you create an Offer after obtaining window.stream because the offer needs to contain the specific technical details of the media tracks you want to share
            connections[id2]
              .createOffer()
              .then((discription) => {
                connections[id2]
                  .setLocalDescription(discription)
                  .then(() => {
                    socketRef.current.emit(
                      "signal",
                      id2,
                      JSON.stringify({
                        sdp: connections[id2].localDescription,
                      }),
                    );
                  })
                  .catch((e) => console.log(e));
              })
              .catch((e) => console.log(e));
          }
        }
      });
    });
  };

  //define user media function
  // let getUserMedia = async () => {
  //   //check if audio and video is there
  //   if ((video && videoAvl) || (audio && audioAvl)) {
  //     navigator.mediaDevices
  //       .getUserMedia({ video: video, audio: audio })
  //       .then((userMediaSuccess) => {
  //         //todo : make video and audio success notification
  //       })
  //       .then((stream) => {})
  //       .catch((e) => console.log(e));
  //   } else {
  //     try {
  //       let tracks = localVideoRef.current.srcObject.getTracks();
  //       tracks.forEach((t) => t.stop());
  //     } catch (e) {
  //       console.log(e);
  //     }
  //   }
  // };

  let silent = () => {
    let sound = new AudioContext();
    let oscilator = sound.createOscillator();

    let dst = oscilator.connect(sound.createMediaStreamDestination());
    oscilator.start();
    sound.resume();
    return Object.assign(dst.stream.getAudioTracks()[0], { enabled: false });
  };

  let balck = ({ height = 480, width = 640 } = {}) => {
    let canvas = Object.assign(document.createElement("canvas"), {
      width,
      height,
    });

    canvas.getContext("2d").fillRect(0, 0, width, height);
    let stream = canvas.captureStream();
    return Object.assign(stream.getTracks()[0], { enabled: false });
  };

  //get media steam
  let connect = () => {
    setAudioAvl(audioAvl);
    setVideoAvl(videoAvl);
    connectToServer();
    setAskUserName(false);
    //then run get user media, the reason we wrote this in async is run when we have audio and vieo aval and should run only on every time they both changes
  };

  let handleVideo = () => {
    console.log("localStream tracks:", window.localStream?.getVideoTracks());
    console.log(
      "is same as video element stream?",
      localVideoRef.current.srcObject === window.localStream,
    );
    const newState = !video;
    setVideo(newState);
    if (window.localStream) {
      window.localStream.getVideoTracks().forEach((track) => {
        track.enabled = newState;
      });
    }
  };

  let handleScreenShare = () => {
    setScreen(!screen);
  };

  let sendMessage = () => {
    socketRef.current.emit("chat-msg", message, username);
    setMessage("");
  };

  let handleAudio = () => {
    const newState = !audio;
    setAudio(newState);
    if (window.localStream) {
      window.localStream.getAudioTracks().forEach((track) => {
        track.enabled = newState;
      });
    }
  };

  let getDisplayMediaSuccess = (stream) => {
    try {
      window.localStream.getTracks().forEach((track) => track.stop());
    } catch (e) {
      console.log(e);
    }

    window.localStream = stream;
    localVideoRef.current.srcObject = stream;

    for (let d in connections) {
      if (d == socketRef.current.id) continue;
      window.localStream.getTracks().forEach((track) => {
        connections[d].addTrack(track, window.localStream);
      });
      connections[d].createOffer().then((des) => [
        connections[d]
          .setLocalDescription(des)
          .then(() => {
            socketRef.current.emit(
              "signal",
              d,
              JSON.stringify({ sdp: connections[d].localDescription }),
            );
          })
          .catch((e) => console.log(e)),
      ]);
    }

    stream.getTracks().forEach(
      (track) =>
        (track.onended = () => {
          //make the audio and video as false.
          setScreen(false);

          try {
            //stop every track of current object
            let track = localVideoRef.current.srcObject().getTracks();
            track.forEach((t) => t.stop());
          } catch (e) {
            console.log(e);
          }
          //black silence
         window.localStream = new MediaStream([balck(), silent()]);
          //make the user stream to blacksilence.
          localVideoRef.current.srcObject = window.localStream;
          getUserMedia();
        }),
    );
  };
  let handleEnd = () => {
    try {
      let tracks = localVideoRef.current.srcObject.getTracks();
      tracks.forEach((t) => t.stop());
    } catch (e) {
      console.log(e);
    }

    navigate("/home");
  };

  let getDisplayMedia = async () => {
    if (screen) {
      if (navigator.mediaDevices.getDisplayMedia) {
        navigator.mediaDevices
          .getDisplayMedia({ video: true, audio: true })
          .then(getDisplayMediaSuccess)
          .then((stream) => {})
          .catch((e) => console.log(e));
      }
    }
  };

  useEffect(() => {
    //if screen if avl
    if (screen !== undefined) {
      getDisplayMedia();
    }
  }, [screen]);

  useEffect(() => {
    getPermission();
  }, []);
  useEffect(() => {
    if (!askUserName && localVideoRef.current && window.localStream) {
      localVideoRef.current.srcObject = window.localStream;
    }
  }, [askUserName]);
  return (
    <div>
      {askUserName == true ? (
        <div>
          <h2>Lobby</h2>
          <TextField
            id="outlined-basic"
            label="user name"
            value={username}
            variant="outlined"
          />
          <Button variant="contained" onClick={connect}>
            Connect
          </Button>

          <div>
            <video ref={localVideoRef} autoPlay muted></video>
          </div>
        </div>
      ) : (
        <div id="bg1">
          <video
            className="my_video"
            ref={localVideoRef}
            autoPlay
            muted
          ></video>
          <div className="room">
            {videos.map((v) => (
              <div key={v.socketId}>
                <video
                  data-socket={v.socketId}
                  ref={(ref) => {
                    if (ref && v.stream) {
                      ref.srcObject = v.stream;
                    }
                  }}
                  autoPlay
                ></video>
              </div>
            ))}
          </div>

          <div className="call-logs">
            <IconButton style={{ color: "red" }} onClick={handleEnd}>
              <CallEndIcon />
            </IconButton>
            <IconButton style={{ color: "white" }} onClick={handleVideo}>
              {video !== true ? <VideocamOffIcon /> : <VideocamIcon />}
            </IconButton>
            <IconButton style={{ color: "white" }} onClick={handleAudio}>
              {audio !== true ? <MicOffIcon /> : <MicIcon />}
            </IconButton>
            <Badge badgeContent={newMsg} max={999} color="secondary">
              <IconButton
                style={{ color: "white" }}
                onClick={() => {
                  setShowModel(!showModel);
                  setNewMsg(0);
                }}
              >
                <MessageIcon />
              </IconButton>
            </Badge>

            <IconButton onClick={handleScreenShare} style={{ color: "white" }}>
              {screenAvl === true ? (
                <StopScreenShareIcon />
              ) : (
                <ScreenShareIcon />
              )}
            </IconButton>
          </div>
          {showModel == true ? (
            <div className="chat">
              <h1>Chat</h1>
              <div className="chat-area">
                <div className="msgArea">
                  {messages.length > 0 ? (
                    messages.map((msg, idx) => {
                      return (
                        <div style={{ marginBottom: "20px" }} key={idx}>
                          <p style={{ fontWeight: "bold" }}>{msg.sender}</p>
                          <p>{msg.data}</p>
                        </div>
                      );
                    })
                  ) : (
                    <h2>No Messages Yet</h2>
                  )}
                </div>
                <TextField
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  id="outlined-basic"
                  label="Outlined"
                  variant="outlined"
                />
                <Button onClick={sendMessage} variant="contained">
                  Send
                </Button>
              </div>
            </div>
          ) : (
            <></>
          )}
        </div>
      )}
    </div>
  );
};
