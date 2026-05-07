/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum MatchStatus {
  LIVE = 'LIVE',
  UPCOMING = 'UPCOMING',
  COMPLETED = 'COMPLETED',
}

export interface Player {
  id: string;
  name: string;
  role: 'batsman' | 'bowler' | 'all-rounder' | 'wicket-keeper';
  battingStyle: string;
  bowlingStyle: string;
}

export interface FielderPosition {
  id: string;
  name: string;
  x: number; // 0 to 100 (relative to center)
  y: number; // 0 to 100 (relative to center)
  isDraggable?: boolean;
}

export interface MatchState {
  matchId: string;
  teams: {
    batting: { 
      name: string; 
      shortName: string; 
      score: number; 
      wickets: number; 
      overs: number;
      colors?: { primary: string; secondary: string };
    };
    bowling: { 
      name: string; 
      shortName: string;
      colors?: { primary: string; secondary: string };
    };
  };
  striker: Player;
  nonStriker: Player;
  bowler: Player;
  fielders: Player[];
  lastEvents: string[];
  target?: number;
  requiredRuns?: number;
  remainingBalls?: number;
  tacticalNuance?: string;
  winProbability?: { batting: number; bowling: number };
}

export type TacticalStrategy = 'Attacking' | 'Defensive' | 'Leg Spin Trap' | 'Death Overs' | 'PowerPlay';

export const STRATEGY_POSITIONS: Record<TacticalStrategy, { x: number; y: number }[]> = {
  'Attacking': [
    { x: 0, y: -90 }, { x: 15, y: -85 }, { x: 30, y: -80 }, { x: 45, y: -30 }, 
    { x: 20, y: 40 }, { x: -20, y: 40 }, { x: -30, y: -40 }, { x: 0, y: 80 }, { x: 60, y: 0 }
  ],
  'Defensive': [
    { x: 0, y: -95 }, { x: 80, y: 20 }, { x: -80, y: 20 }, { x: 40, y: 90 },
    { x: -40, y: 90 }, { x: 90, y: -30 }, { x: -90, y: -30 }, { x: 60, y: -70 }, { x: -60, y: -70 }
  ],
  'Leg Spin Trap': [
    { x: 0, y: -90 }, { x: -30, y: -10 }, { x: -40, y: 20 }, { x: -50, y: 50 },
    { x: -10, y: 80 }, { x: 20, y: 70 }, { x: 60, y: 10 }, { x: 40, y: -40 }, { x: 10, y: -60 }
  ],
  'Death Overs': [
    { x: 0, y: -95 }, { x: 95, y: 0 }, { x: -95, y: 0 }, { x: 0, y: 95 },
    { x: 70, y: 70 }, { x: -70, y: 70 }, { x: 50, y: -80 }, { x: -50, y: -80 }, { x: 80, y: -40 }
  ],
  'PowerPlay': [
    { x: 0, y: -90 }, { x: 20, y: -80 }, { x: 40, y: 30 }, { x: -40, y: 30 },
    { x: 0, y: 40 }, { x: 60, y: -20 }, { x: -60, y: -20 }, { x: 10, y: -10 }, { x: -10, y: -10 }
  ]
};

export interface Decision {
  id: string;
  userId: string;
  matchId: string;
  over: number;
  ball: number;
  type: 'bowling_change' | 'field_change' | 'tactic_change';
  payload: any;
  timestamp: number;
  meritScore?: number;
  aiFeedback?: string;
}

export interface TacticalMeritResult {
  score: number;
  reasoning: string;
  historicalContext: string;
  optimalMove: string;
}

export const DEFAULT_FIELD_POSITIONS: FielderPosition[] = [
  { id: '1', name: 'Wicket Keeper', x: 0, y: -90 },
  { id: '2', name: 'Slip 1', x: 15, y: -85 },
  { id: '3', name: 'Point', x: 80, y: 0 },
  { id: '4', name: 'Cover', x: 60, y: 60 },
  { id: '5', name: 'Mid Off', x: 20, y: 80 },
  { id: '6', name: 'Mid On', x: -20, y: 80 },
  { id: '7', name: 'Mid Wicket', x: -60, y: 60 },
  { id: '8', name: 'Square Leg', x: -80, y: 0 },
  { id: '9', name: 'Fine Leg', x: -40, y: -80 },
];
