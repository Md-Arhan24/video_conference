# 🎥 Zoom Clone — Real-Time Video Conferencing App

A full-stack video conferencing web application built with the **MERN stack**, featuring real-time peer-to-peer video calls, live chat, screen sharing, and secure authentication — similar in spirit to Zoom/Google Meet.

> Built as a hands-on project to learn WebRTC, real-time communication, and full-stack application architecture.

<!-- Add a demo link or screenshot/GIF here once deployed -->
**Live Demo:** [Add your deployed link here]
**Demo Video / Screenshots:** [Add link or embed images here]

---

## 🚀 Features

- **Authentication & Authorization** — Secure user signup/login with JWT-based auth, protected routes, and session handling.
- **Peer-to-Peer Video Calling** — Real-time video/audio calls established directly between users using WebRTC, minimizing latency and server load.
- **In-Call Chat** — Real-time text messaging during meetings using Socket.io.
- **Screen Sharing** — Share your screen mid-call using the browser's `getDisplayMedia` API, swapped live into the active peer connection.
- **Meeting History** — Past meetings are logged and stored per user, viewable from a dashboard/history page.
- **Room-Based Meetings** — Users can create or join meetings via unique room/meeting IDs.
- **Responsive UI** — Clean, mobile-friendly interface built with React.

---

## 🛠️ Tech Stack

**Frontend**
- React.js
- [Your CSS framework — e.g. Tailwind CSS / Material UI / CSS Modules]
- Socket.io-client
- WebRTC (native browser APIs)

**Backend**
- Node.js
- Express.js
- Socket.io (signaling server for WebRTC)
- MongoDB with Mongoose (data persistence — users, meeting history)
- JSON Web Tokens (JWT) for authentication
- bcrypt for password hashing

**Real-Time Communication**
- WebRTC (`RTCPeerConnection`, ICE, STUN/TURN) for peer-to-peer audio/video
- Socket.io for signaling (SDP offer/answer + ICE candidate exchange) and chat

---

## 📂 Project Structure

```
project-root/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/         # Auth / user context
│   │   ├── utils/            # WebRTC helper functions
│   │   └── App.js
│   └── package.json
│
├── server/                 # Express backend
│   ├── controllers/
│   ├── models/              # User, Meeting schemas
│   ├── routes/
│   ├── middleware/          # Auth middleware
│   ├── socket/               # Socket.io signaling logic
│   └── server.js
│
└── README.md
```

*(Adjust this to match your actual folder layout.)*

---

## ⚙️ How It Works

1. **Authentication** — Users sign up/log in; the backend issues a JWT stored client-side, used to protect routes and meeting access.
2. **Joining a Meeting** — A user creates or joins a meeting room using a unique room ID. This connects them to a Socket.io namespace/room used purely for signaling.
3. **Signaling** — When a second peer joins, both browsers exchange **SDP offers/answers** and **ICE candidates** through the Socket.io server to negotiate a direct connection.
4. **Peer-to-Peer Connection** — Once negotiation completes, audio and video stream **directly between peers** via `RTCPeerConnection` — the backend is no longer in the media path, keeping latency low.
5. **Chat** — Chat messages during the call are sent through Socket.io in real time (kept on the signaling server rather than P2P, for simplicity and persistence).
6. **Screen Share** — Clicking "Share Screen" captures the screen via `getDisplayMedia()` and replaces the video track on the existing peer connection, so the other participant sees the shared screen without renegotiating the whole call.
7. **Meeting History** — On meeting end, metadata (participants, duration, timestamp) is saved to MongoDB and shown on the user's history/dashboard page.

---

## 📦 Installation & Setup

```bash
# Clone the repository
git clone [your-repo-link]
cd project-root

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### Environment Variables

Create a `.env` file in the `server/` directory:

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:3000
```

### Run the app

```bash
# Start backend
cd server
npm run dev

# Start frontend (in a separate terminal)
cd client
npm start
```

---

## 🔮 Future Improvements

- Add an SFU (Selective Forwarding Unit) to support group calls beyond a handful of participants (mesh doesn't scale well past 4-6 peers)
- Add TURN server fallback for users behind strict NATs/firewalls
- Recording meetings
- Meeting scheduling with calendar/email invites
- Mute/video-toggle indicators visible to all participants

---

## 📚 What I Learned

- **WebRTC fundamentals** — how peer-to-peer connections are actually established: the role of ICE for finding a viable network path, STUN for NAT traversal, and why a signaling server (which WebRTC deliberately doesn't define) is required to exchange SDP offers/answers and ICE candidates before any direct media can flow.
- **Real-time architecture** — using Socket.io effectively as a signaling layer, separate from the actual media stream, and understanding why keeping video/audio P2P (instead of routing through the backend) matters for latency and server cost.
- **Authentication & security** — implementing JWT-based auth, protected routes, and password hashing, and handling auth state across a React app.
- **Full-stack integration** — connecting a React frontend, Express/Node backend, MongoDB persistence, and two real-time layers (Socket.io + WebRTC) into one coherent application.
- **Scaling trade-offs** — recognizing the limits of a mesh topology for multi-party calls and why production video apps use an SFU/MCU instead once group size grows.
- **Debugging real-time systems** — real-time, stateful connections (sockets + peer connections) are harder to debug than typical REST flows, since bugs often show up as timing/race issues rather than clean errors.

---

## 👤 Author

**[MOHAMMED ARHAN AHMED]**
[GitHub](https://github.com/Md-Arhan24) • [LinkedIn](https://www.linkedin.com/in/mohammedarhanahmed/) • [Portfolio](COMING SOON)