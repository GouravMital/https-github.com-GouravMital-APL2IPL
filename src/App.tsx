/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  MapPin, 
  Users, 
  Zap, 
  ChevronRight, 
  BarChart3, 
  History, 
  Settings,
  ShieldCheck,
  Sword,
  Target,
  RefreshCw,
  Globe
} from 'lucide-react';
import { CricketField } from './components/CricketField';
import { useTacticsStore } from './store';
import { calculateTacticalMerit } from './lib/scoring';
import { fetchLiveCricketData } from './services/geminiService';
import { PlayerPool } from './components/PlayerPool';
import { MatchSettings } from './components/MatchSettings';
import { ChatAssistant } from './components/ChatAssistant';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './components/ui/card';
import { Badge } from './components/ui/badge';
import { Button } from './components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { ScrollArea } from './components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./components/ui/dialog";
import { Toaster, toast } from 'sonner';

const socket = io();

export default function App() {
  const { matchState, setMatchState, decisions, addDecision, userScore, updateUserScore, applyStrategy } = useTacticsStore();
  const [activeTab, setActiveTab] = useState('field');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);

  const bowlColor = matchState?.teams?.bowling?.colors?.primary || "#1e293b";
  const batColor = matchState?.teams?.batting?.colors?.primary || "#334155";

  useEffect(() => {
    socket.on('match_update', (data) => {
      setMatchState(data);
      
      // Update fielder names in store if names are provided in the update
      if (data.fielders && data.fielders.length > 0) {
        useTacticsStore.setState((state) => {
          const newPositions = [...state.fieldPositions];
          data.fielders.forEach((f: any, i: number) => {
            if (newPositions[i]) {
              newPositions[i] = { ...newPositions[i], name: f.name };
            }
          });
          return { fieldPositions: newPositions };
        });
      }
    });

    // Auto-sync if it's the first time
    const timer = setTimeout(() => {
      if (matchState?.matchId === 'live-simulation') {
        handleLiveSync();
      }
    }, 2000);

    return () => {
      socket.off('match_update');
      clearTimeout(timer);
    };
  }, []); // Only once on mount

  const handleLiveSync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    const id = toast.loading("Syncing Live Stats via Gemini Search...");
    
    try {
      const liveData = await fetchLiveCricketData();
      if (liveData && liveData.teams) {
        // Ensure colors are present, if not provide some defaults
        if (!liveData.teams.bowling.colors) {
          liveData.teams.bowling.colors = { primary: "#00ff9c", secondary: "#0a0c10" };
        }
        if (!liveData.teams.batting.colors) {
          liveData.teams.batting.colors = { primary: "#ffffff", secondary: "#151921" };
        }

        socket.emit('sync_match_data', liveData);
        
        // If we have fielders, we might want to reset their labels or positions
        // But for now, the socket update will update matchState which the UI uses for some stats
        
        toast.success(`Match Synced: ${liveData.teams.batting.shortName || 'BAT'} vs ${liveData.teams.bowling.shortName || 'BOWL'}`, { id });
      } else {
        toast.error("No active matches detected. Try again later.", { id });
      }
    } catch (err) {
      toast.error("Sync failed. Check Gemini API connectivity.", { id });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleTacticalSubmission = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    const matchContext = `${matchState?.teams?.batting?.score}/${matchState?.teams?.batting?.wickets} in ${matchState?.teams?.batting?.overs} overs. Striker: ${matchState?.striker?.name}. Bowler: ${matchState?.bowler?.name}.`;
    
    try {
      const result = await calculateTacticalMerit({
        matchContext,
        userDecision: "Custom field adjustments based on bowler strengths.",
        actualDecision: "Standard strategy.",
        outcomeDelta: 0.15
      });

      const newDecision = {
        id: Math.random().toString(36).substr(2, 9),
        userId: 'temp-user',
        matchId: 'iopl-live-1',
        over: matchState?.teams?.batting?.overs || 0,
        ball: 1,
        type: 'field_change' as const,
        payload: { strategy: 'manual' },
        timestamp: Date.now(),
        meritScore: result.score,
        aiFeedback: result.reasoning
      };

      addDecision(newDecision);
      updateUserScore(result.score);
      
      toast.success(`Scored ${result.score}!`, {
        description: result.reasoning,
        style: { border: `1px solid ${bowlColor}` }
      });
    } catch (err) {
      toast.error("Analysis failed. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStrategyApply = (strategy: any) => {
    applyStrategy(strategy);
    toast.info(`Applied ${strategy} strategy`, {
      description: "Fielders are repositioning to optimal zones.",
      icon: <Sword className="w-4 h-4" style={{ color: bowlColor }} />
    });
  };

  const handleManeuver = (m: { name: string; cost: string }) => {
    const costNum = parseInt(m.cost);
    if (userScore < costNum) {
      toast.error("Insufficient Merit Points", {
        description: `You need ${costNum} merit to execute ${m.name}`
      });
      return;
    }

    updateUserScore(-costNum);
    toast.success(`Executed ${m.name}`, {
      description: `Tactical maneuver deployed successfully. -${costNum} Merit`,
      icon: <Zap className="w-4 h-4 text-amber-400" />
    });
  };

  const handleReviewStats = (entity: string) => {
    toast.promise(
      new Promise((resolve) => setTimeout(resolve, 800)),
      {
        loading: `Retrieving historical data for ${entity}...`,
        success: (data) => `Analyzed: ${entity} has a 68% weakness in this sector.`,
        error: 'Failed to retrieve data',
      }
    );
  };

  return (
    <div className="min-h-screen bg-[#05070a] text-white font-sans selection:bg-[#00ff9c]/30 flex flex-col relative overflow-hidden selection:text-black transition-colors duration-700" style={{ '--team-color': bowlColor, '--bat-color': batColor } as any}>
      {/* Immersive Background Effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#00ff9c]/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 blur-[120px] rounded-full" />
        <div className="absolute inset-0 stadium-background opacity-20" />
      </div>

      {/* Header */}
      <header className="max-w-[1400px] mx-auto px-4 py-4 flex items-center justify-between border-b" style={{ borderColor: `${bowlColor}20` }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 flex items-center justify-center rounded-sm shadow-[0_0_20px_rgba(0,255,156,0.3)]" style={{ backgroundColor: bowlColor, boxShadow: `0 0 20px ${bowlColor}40` }}>
            <span className="text-black font-extrabold text-xl">TF</span>
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tighter leading-none italic uppercase">Tactical Field</h1>
            <div className="flex items-center gap-2">
              <p className="text-[10px] font-mono uppercase tracking-widest opacity-80" style={{ color: bowlColor }}>{matchState?.teams?.bowling?.shortName || "DEF"} Captain Mode v1.2</p>
              <span className="text-[8px] px-1 py-0.5 rounded bg-white/5 border border-white/10 text-[#8e9299] uppercase font-bold">API Protected</span>
            </div>
          </div>
        </div>

        <div className="hidden lg:flex items-center bg-[#151921] px-4 py-2 border border-white/5 rounded gap-6">
          <div className="text-center group relative">
            <p className="text-[10px] text-[#8e9299] uppercase font-bold flex items-center gap-1">
              Match Status
              <button 
                onClick={handleLiveSync}
                disabled={isSyncing}
                className="transition-all"
                style={{ color: isSyncing ? bowlColor : '#8e9299' }}
                title="Sync Live Data via Gemini"
              >
                <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : 'hover:scale-110'}`} />
              </button>
            </p>
            <p className="font-bold flex items-center gap-2">
               {matchState?.teams?.batting?.shortName || "BAT"} <span className="font-mono" style={{ color: bowlColor }}>{matchState?.teams?.batting?.score}/{matchState?.teams?.batting?.wickets}</span> 
               <span className="text-[#8e9299] text-xs font-normal font-mono">({matchState?.teams?.batting?.overs})</span>
            </p>
          </div>
          <div className="h-8 w-px bg-white/10"></div>
          <div className="text-center">
            <p className="text-[10px] text-[#8e9299] uppercase font-bold">Target</p>
            <p className="font-bold text-[#ffd700] font-mono">{matchState?.target || "TBD"}</p>
          </div>
          <div className="h-8 w-px bg-white/10"></div>
          <div className="text-center">
            <p className="text-[10px] text-[#8e9299] uppercase font-bold">Required</p>
            <p className="font-bold font-mono">{matchState?.requiredRuns || "0"} <span className="text-xs font-normal text-[#8e9299]">of {matchState?.remainingBalls || "0"}</span></p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-[10px] text-[#8e9299] uppercase font-bold">Tactical Merit</p>
            <p className="text-xl font-extrabold font-mono leading-none tracking-tighter" style={{ color: bowlColor }}>{userScore.toFixed(1)}</p>
          </div>
          <div className="w-10 h-10 rounded-full merit-gauge relative flex items-center justify-center p-1 bg-[#151921]">
            <div className="w-full h-full rounded-full bg-[#151921] flex items-center justify-center text-[10px] font-bold">
              <Zap className="w-4 h-4" style={{ color: bowlColor, fill: `${bowlColor}20` }} />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto flex flex-1 gap-4 p-4 h-[calc(100vh-80px)] overflow-hidden">
        
        {/* Left Aside - Squad & Control */}
        <aside className="w-72 flex flex-col gap-4 overflow-hidden shrink-0 hidden md:flex">
          <div className="bg-[#151921] border border-white/5 p-4 rounded-lg flex-1 flex flex-col gap-6 overflow-hidden">
            <PlayerPool />
            
            <div className="border-t border-white/5 pt-4">
              <h2 className="text-xs font-bold uppercase text-[#8e9299] mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: bowlColor }}></span> 
                Bowling Control
              </h2>
              
              <div className="bg-[#0a0c10] p-3 rounded relative overflow-hidden border cursor-pointer hover:bg-white/5 transition-colors group" 
                style={{ borderColor: bowlColor }}
                onClick={() => handleReviewStats(matchState?.bowler?.name || 'Current Bowler')}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-bold">{matchState?.bowler?.name || 'J. Bumrah'}</span>
                  <span className="text-[9px] px-1 font-black uppercase text-black" style={{ backgroundColor: bowlColor }}>Active</span>
                </div>
                <p className="text-[9px] font-mono text-[#8e9299] uppercase">Slot: {matchState?.bowler?.role || 'Bowler'}</p>
              </div>
            </div>

            <div className="border-t border-white/5 pt-4">
              <h2 className="text-xs font-bold uppercase text-[#8e9299] mb-3 flex items-center gap-2">
                <Sword className="w-3 h-3" style={{ color: bowlColor }} />
                Technical Maneuvers
              </h2>
              <div className="space-y-2">
                {[
                  { name: 'Slower Ball Variation', cost: '10' },
                  { name: 'Leg-Side Trap Build-up', cost: '15' },
                  { name: 'Death Over Execution', cost: '25' }
                ].map((m, i) => (
                  <button 
                    key={i} 
                    onClick={() => handleManeuver(m)}
                    className="w-full p-2 bg-white/5 hover:bg-white/10 active:scale-[0.98] border border-white/5 rounded text-left flex justify-between items-center group transition-all"
                  >
                    <span className="text-[10px] font-bold text-white/80 group-hover:text-white leading-tight">{m.name}</span>
                    <span className="text-[9px] font-mono text-[#8e9299] uppercase shrink-0">M-{m.cost}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Central Section - Field Editor */}
        <section className="flex-1 flex flex-col gap-4 overflow-hidden min-w-0">
          <div className="bg-[#151921] border border-white/10 rounded-xl relative overflow-hidden flex flex-col flex-1 shadow-2xl">
            <div className="p-4 border-b border-white/5 flex items-center justify-between bg-black/20">
               <div className="flex items-center gap-3">
                 <div className="w-8 h-8 rounded border border-white/10 flex items-center justify-center">
                    <MapPin className="w-4 h-4" style={{ color: bowlColor }} />
                 </div>
                 <div>
                    <h3 className="text-sm font-bold uppercase tracking-tight leading-none text-white">Interactive Field</h3>
                    <p className="text-[10px] font-mono text-[#8e9299] uppercase tracking-widest">Team: {matchState?.teams?.bowling?.name}</p>
                 </div>
               </div>
               <div className="flex gap-2">
                 {['Attacking', 'Defensive', 'Leg Spin Trap', 'PowerPlay', 'Death Overs'].map((strategy: any) => (
                    <button
                      key={strategy}
                      onClick={() => handleStrategyApply(strategy)}
                      className="px-2 py-1 rounded bg-white/5 border border-white/10 hover:border-white/30 text-[9px] font-black uppercase transition-all hover:scale-105 active:scale-95"
                    >
                      {strategy}
                    </button>
                 ))}
               </div>
            </div>

            <div className="flex-1 relative overflow-hidden">
               <CricketField />
               
               {/* Deploy Action Overlay */}
               <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4">
                  <Button 
                    className="h-14 px-12 text-black font-black text-sm uppercase tracking-widest transition-all active:scale-95"
                    style={{ backgroundColor: bowlColor, boxShadow: `0 0 40px ${bowlColor}30` }}
                    disabled={isSubmitting}
                    onClick={handleTacticalSubmission}
                  >
                    {isSubmitting ? 'CALCULATING MERIT...' : 'DEPLOY TACTICAL MANEUVER'}
                  </Button>
               </div>
            </div>
          </div>
          
          <div className="h-16 flex items-center justify-between px-6 bg-[#151921]/50 border border-white/5 rounded-lg shrink-0">
            <div className="flex gap-6 items-center flex-1">
              <span className="text-[10px] font-mono text-[#8e9299] uppercase tracking-tighter shrink-0">Live Command Stream:</span>
              <p className="text-[11px] font-bold truncate" style={{ color: bowlColor }}>
                {decisions.length > 0 
                  ? `[DECISION LOG] ${decisions[0].aiFeedback} (+${decisions[0].meritScore} Merit)`
                  : '[SYSTEM] Waiting for tactical input...'}
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
               <div className="px-2 py-1 rounded bg-white/5 border border-white/10 text-[9px] font-mono text-[#8e9299]">42ms</div>
               <div className="px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-black uppercase" style={{ color: bowlColor }}>Synced</div>
            </div>
          </div>
        </section>

        {/* Right Aside - Analysis & Customization */}
        <aside className="w-80 flex flex-col gap-4 overflow-hidden shrink-0 hidden lg:flex">
          <Tabs defaultValue="analysis" className="flex-1 flex flex-col overflow-hidden">
            <TabsList className="bg-black/40 border-b border-white/5 p-1 h-12 flex rounded-none">
              <TabsTrigger value="analysis" className="flex-1 text-[10px] font-black uppercase">Analysis</TabsTrigger>
              <TabsTrigger value="settings" className="flex-1 text-[10px] font-black uppercase">Config</TabsTrigger>
            </TabsList>

            <TabsContent value="analysis" className="flex-1 overflow-y-auto mt-0 p-1 space-y-4">
              <div className="bg-[#151921] border border-white/5 p-4 rounded-lg">
                <h3 className="text-xs font-black uppercase mb-3 text-[#ffd700] flex items-center gap-2">
                  <ShieldCheck className="w-3 h-3" />
                  Strategic Predictor
                </h3>
                <div className="space-y-4">
                  <div 
                    className="bg-black/30 p-3 rounded italic text-[11px] border-l-2 border-[#ffd700] text-white/80 leading-relaxed font-medium cursor-help hover:bg-black/50 transition-colors"
                    onClick={() => handleReviewStats('Strategic Predictor')}
                  >
                    {matchState?.tacticalNuance || `Focus on ${matchState?.striker?.name || 'the striker'}'s leg-side weakness. Consider moving fine leg deeper.`}
                  </div>
                  
                  {matchState?.winProbability && (
                    <div className="bg-black/40 p-3 rounded-lg border border-white/5">
                      <div className="flex justify-between text-[10px] font-bold uppercase mb-2">
                        <span style={{ color: batColor }}>{matchState.teams.batting.shortName} WIN: {matchState.winProbability.batting}%</span>
                        <span style={{ color: bowlColor }}>{matchState.teams.bowling.shortName} WIN: {matchState.winProbability.bowling}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden flex">
                        <div className="h-full transition-all duration-1000" style={{ width: `${matchState.winProbability.batting}%`, backgroundColor: batColor }} />
                        <div className="h-full transition-all duration-1000" style={{ width: `${matchState.winProbability.bowling}%`, backgroundColor: bowlColor }} />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-[#151921] border border-white/5 rounded-lg overflow-hidden flex flex-col min-h-[300px]">
                <div className="p-3 border-b border-white/5 bg-black/20 flex justify-between items-center">
                  <span className="text-[10px] font-black uppercase text-white/40 tracking-wider">Tactical History</span>
                  <History className="w-3 h-3 text-white/20" />
                </div>
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-3">
                    {decisions.map((d, i) => (
                      <div key={i} className="p-3 bg-black/20 rounded border border-white/5 relative overflow-hidden group">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-[9px] font-mono font-bold" style={{ color: bowlColor }}>T-{d.timestamp % 1000}</span>
                          <span className="text-[10px] font-black" style={{ color: bowlColor }}>+{d.meritScore}</span>
                        </div>
                        <p className="text-[10px] text-white/60 leading-tight line-clamp-2">{d.aiFeedback}</p>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>

              <Dialog open={isLeaderboardOpen} onOpenChange={setIsLeaderboardOpen}>
                <DialogTrigger className="w-full h-12 bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all group rounded-lg flex items-center justify-center cursor-pointer">
                  <Trophy className="w-4 h-4 mr-2 group-hover:scale-110" />
                  Open Hall of Fame
                </DialogTrigger>
                <DialogContent className="bg-[#0a0c10] border-white/10 text-white max-w-lg">
                  <DialogHeader>
                    <DialogTitle className="text-2xl font-black uppercase italic italic tracking-tighter flex items-center gap-3">
                      <Trophy className="w-6 h-6" style={{ color: bowlColor }} />
                      Tactical Elite Leaderboard
                    </DialogTitle>
                    <DialogDescription className="text-[#8e9299] text-xs font-mono uppercase tracking-[0.2em] pt-1 border-t border-white/5">
                      Global ranking of strategic field commanders
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="space-y-3 mt-6">
                    {[
                      { name: 'CaptainCool7', score: '12,490', rank: '01', color: '#FFD700' },
                      { name: 'MasterTactician', score: '9,842', rank: 'YOU', color: bowlColor },
                      { name: 'DhoniFan99', score: '8,721', rank: '03', color: '#C0C0C0' },
                      { name: 'TacticsGuru', score: '7,501', rank: '04', color: '#CD7F32' },
                    ].map((player, i) => (
                      <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded border border-white/5 group hover:bg-white/[0.07] transition-all">
                        <div className="flex items-center gap-5">
                          <span className="text-xl font-black italic w-10 text-center" style={{ color: player.color }}>{player.rank}</span>
                          <div>
                            <p className="text-sm font-black uppercase leading-none">{player.name}</p>
                            <p className="text-[10px] text-white/40 font-mono mt-1 uppercase">Level 42 Commander</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-black font-mono leading-none" style={{ color: player.rank === 'YOU' ? bowlColor : 'white' }}>{player.score}</p>
                          <p className="text-[9px] text-[#8e9299] uppercase font-bold mt-1">Accuracy: 94%</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </DialogContent>
              </Dialog>
            </TabsContent>

            <TabsContent value="settings" className="flex-1 overflow-y-auto mt-0 p-1">
              <MatchSettings />
            </TabsContent>
          </Tabs>
        </aside>
      </main>
      
      <ChatAssistant />
      <Toaster position="top-center" expand={true} richColors theme="dark" />
    </div>
  );
}
