import { create } from 'zustand';
import { MatchState, Decision, FielderPosition, DEFAULT_FIELD_POSITIONS, TacticalStrategy, STRATEGY_POSITIONS, Player } from './types';

interface TacticsStore {
  currentMatch: any | null;
  matchState: MatchState | null;
  fieldPositions: FielderPosition[];
  decisions: Decision[];
  userScore: number;
  availablePlayers: Player[];
  
  setCurrentMatch: (match: any) => void;
  setMatchState: (state: MatchState) => void;
  updateMatchState: (partial: Partial<MatchState>) => void;
  setFieldPositions: (positions: FielderPosition[]) => void;
  updateFieldPosition: (id: string, x: number, y: number) => void;
  applyStrategy: (strategy: TacticalStrategy) => void;
  addDecision: (decision: Decision) => void;
  updateUserScore: (points: number) => void;
  addFielderToPitch: (player: Player) => void;
  removeFielderFromPitch: (id: string) => void;
  setAvailablePlayers: (players: Player[]) => void;
}

export const useTacticsStore = create<TacticsStore>((set) => ({
  currentMatch: null,
  matchState: {
    matchId: 'iopl-live-1',
    teams: {
      batting: { 
        name: 'Royal Challengers Bengaluru', 
        shortName: 'RCB', 
        score: 182, 
        wickets: 4, 
        overs: 18.2,
        colors: { primary: '#f12711', secondary: '#f5af19' }
      },
      bowling: { 
        name: 'Sunrisers Hyderabad', 
        shortName: 'SRH',
        colors: { primary: '#ff4b2b', secondary: '#ff416c' }
      }
    },
    striker: { id: 's1', name: 'V. Kohli', role: 'batsman', battingStyle: 'RHB', bowlingStyle: 'Med' },
    nonStriker: { id: 's2', name: 'F. du Plessis', role: 'batsman', battingStyle: 'RHB', bowlingStyle: 'Leg' },
    bowler: { id: 'b1', name: 'P. Cummins', role: 'bowler', battingStyle: 'RHB', bowlingStyle: 'Fast' },
    fielders: [],
    lastEvents: ['4', '1', 'W', '6', '2', '0'],
    target: 205,
    requiredRuns: 23,
    remainingBalls: 10,
    tacticalNuance: 'Kohli is looking to target the cow-corner. SRH needs to block the deep mid-wicket boundary.',
    winProbability: { batting: 42, bowling: 58 }
  },
  fieldPositions: DEFAULT_FIELD_POSITIONS,
  decisions: [],
  userScore: 100, // Starting merit
  availablePlayers: [
    { id: 'p1', name: 'Pat Cummins', role: 'bowler', battingStyle: 'RHB', bowlingStyle: 'RAF' },
    { id: 'p2', name: 'Mitchell Starc', role: 'bowler', battingStyle: 'LHB', bowlingStyle: 'LAF' },
    { id: 'p3', name: 'Travis Head', role: 'batsman', battingStyle: 'LHB', bowlingStyle: 'ROS' },
    { id: 'p4', name: 'Abhishek Sharma', role: 'all-rounder', battingStyle: 'LHB', bowlingStyle: 'LAO' },
    { id: 'p5', name: 'Heinrich Klaasen', role: 'wicket-keeper', battingStyle: 'RHB', bowlingStyle: 'None' },
    { id: 'p6', name: 'Bhuvneshwar Kumar', role: 'bowler', battingStyle: 'RHB', bowlingStyle: 'RAM' },
    { id: 'p7', name: 'T. Natarajan', role: 'bowler', battingStyle: 'LHB', bowlingStyle: 'LAF' },
    { id: 'p8', name: 'Mayank Agarwal', role: 'batsman', battingStyle: 'RHB', bowlingStyle: 'None' },
    { id: 'p9', name: 'Shahbaz Ahmed', role: 'all-rounder', battingStyle: 'LHB', bowlingStyle: 'LAO' },
    { id: 'p10', name: 'Nitish Reddy', role: 'all-rounder', battingStyle: 'RHB', bowlingStyle: 'RAM' },
    { id: 'p11', name: 'Jaydev Unadkat', role: 'bowler', battingStyle: 'RHB', bowlingStyle: 'LAF' },
  ],

  setCurrentMatch: (match) => set({ currentMatch: match }),
  setMatchState: (state) => set({ matchState: state }),
  updateMatchState: (partial) => set((state) => ({
    matchState: state.matchState ? { ...state.matchState, ...partial } : null
  })),
  setFieldPositions: (positions) => set({ fieldPositions: positions }),
  updateFieldPosition: (id, x, y) => set((state) => ({
    fieldPositions: state.fieldPositions.map((f) => 
      f.id === id ? { ...f, x, y } : f
    )
  })),
  addFielderToPitch: (player) => set((state) => {
    if (state.fieldPositions.length >= 11) return state; // Limit to 11 players including bowler/keeper? Actually traditionally 9+1+1
    if (state.fieldPositions.some(f => f.id === player.id)) return state;
    return {
      fieldPositions: [...state.fieldPositions, { id: player.id, name: player.name, x: 0, y: 0 }]
    };
  }),
  removeFielderFromPitch: (id) => set((state) => ({
    fieldPositions: state.fieldPositions.filter(f => f.id !== id)
  })),
  applyStrategy: (strategy) => set((state) => {
    const coords = STRATEGY_POSITIONS[strategy];
    return {
      fieldPositions: state.fieldPositions.map((f, i) => ({
        ...f,
        x: coords[i]?.x ?? f.x,
        y: coords[i]?.y ?? f.y
      }))
    };
  }),
  addDecision: (decision) => set((state) => ({
    decisions: [decision, ...state.decisions]
  })),
  updateUserScore: (points) => set((state) => ({
    userScore: state.userScore + points
  })),
  setAvailablePlayers: (players) => set({ availablePlayers: players }),
}));
