import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { Server } from "socket.io";
import { createServer } from "http";

import axios from "axios";
import rateLimit from "express-rate-limit";

async function startServer() {
  const app = express();
  
  // Rate limiting
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 100, // Limit each IP to 100 requests per windowMs
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many requests, please try again later.' }
  });

  app.use("/api/", limiter);

  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
    },
  });

  const PORT = 3000;
  const CRIC_API_KEY = process.env.CRIC_API_KEY;

  // Real-time Match State
  let matchState: any = {
    matchId: "live-simulation",
    teams: {
      batting: { 
        name: "Sunrisers Hyderabad", 
        shortName: "SRH", 
        score: 182, 
        wickets: 5, 
        overs: 18.4,
        colors: { primary: "#F7A721", secondary: "#000000" } 
      },
      bowling: { 
        name: "Punjab Kings", 
        shortName: "PBKS",
        colors: { primary: "#ED1B24", secondary: "#D1D3D4" }
      }
    },
    striker: { name: "Heinrich Klaasen", id: "hk", role: 'batsman' },
    nonStriker: { name: "Abdul Samad", id: "as", role: 'batsman' },
    bowler: { name: "Arshdeep Singh", id: "as2", role: 'bowler' },
    fielders: [
      { id: 'f1', name: 'Rohit Sharma', role: 'batsman' },
      { id: 'f2', name: 'Hardik Pandya', role: 'all-rounder' },
      { id: 'f3', name: 'Suryakumar Yadav', role: 'batsman' },
      { id: 'f4', name: 'Ishan Kishan', role: 'wicket-keeper' },
      { id: 'f5', name: 'Tim David', role: 'batsman' },
      { id: 'f6', name: 'Tilak Varma', role: 'batsman' },
      { id: 'f7', name: 'Gerald Coetzee', role: 'bowler' },
      { id: 'f8', name: 'Piyush Chawla', role: 'bowler' },
      { id: 'f9', name: 'Akash Madhwal', role: 'bowler' },
    ],
    lastEvents: ["4", "1", "W", "0", "6"],
    target: 188,
    requiredRuns: 46,
    remainingBalls: 22
  };

  const runSimulation = () => {
    setInterval(() => {
      // Simulate ball progression
      if (!matchState.teams || !matchState.teams.batting) return;
      
      let currentOvers = matchState.teams.batting.overs;
      let balls = Math.round((currentOvers % 1) * 10);
      let overs = Math.floor(currentOvers);
      
      balls++;
      if (balls >= 6) {
        balls = 0;
        overs++;
      }
      
      matchState.teams.batting.overs = parseFloat(`${overs}.${balls}`);
      matchState.remainingBalls = Math.max(0, matchState.remainingBalls - 1);
      
      const outcomes = ['0', '1', '2', '4', '6', 'W', 'Wd', 'Nb'];
      const result = outcomes[Math.floor(Math.random() * outcomes.length)];
      
      if (result === 'W') {
        matchState.teams.batting.wickets++;
      } else if (result !== 'Wd' && result !== 'Nb') {
        const runs = parseInt(result) || 0;
        matchState.teams.batting.score += runs;
        matchState.requiredRuns -= runs;
      } else {
        matchState.teams.batting.score += 1;
        matchState.requiredRuns -= 1;
      }

      matchState.lastEvents.push(result);
      if (matchState.lastEvents.length > 6) matchState.lastEvents.shift();

      io.emit("match_update", matchState);
    }, 12000);
  };

  runSimulation();

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);
    socket.emit("match_update", matchState);

    // Sync with real data pushed from client (Gemini-powered)
    socket.on("sync_match_data", (data) => {
      console.log("Syncing match data from client...");
      matchState = { ...matchState, ...data };
      io.emit("match_update", matchState);
    });
  });

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
