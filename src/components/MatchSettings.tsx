import React from 'react';
import { useTacticsStore } from '../store';
import { Settings, Save, RefreshCcw } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { toast } from 'sonner';

export const MatchSettings: React.FC = () => {
  const { matchState, updateMatchState } = useTacticsStore();

  const handleUpdate = (field: string, subfield: string, value: any) => {
    if (!matchState) return;
    
    const newTeams = { ...matchState.teams };
    if (field === 'batting') {
      (newTeams.batting as any)[subfield] = value;
    } else if (field === 'bowling') {
      (newTeams.bowling as any)[subfield] = value;
    }
    
    updateMatchState({ teams: newTeams });
  };

  const handleGlobalUpdate = (field: string, value: any) => {
    updateMatchState({ [field]: value });
  };

  return (
    <div className="bg-[#151921] border border-white/5 p-4 rounded-lg space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-[11px] font-black uppercase text-[#8e9299] flex items-center gap-2">
          <Settings className="w-3 h-3" />
          General Parameters
        </h3>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-[9px] font-black uppercase text-white/40">Target Score</label>
          <Input 
            type="number" 
            value={matchState?.target || 0} 
            onChange={(e) => handleGlobalUpdate('target', parseInt(e.target.value))}
            className="h-8 bg-black/40 border-white/5 text-[11px] font-mono"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-[9px] font-black uppercase text-white/40">Current Score</label>
          <Input 
            type="number" 
            value={matchState?.teams.batting.score || 0} 
            onChange={(e) => handleUpdate('batting', 'score', parseInt(e.target.value))}
            className="h-8 bg-black/40 border-white/5 text-[11px] font-mono"
          />
        </div>
      </div>

      <div className="space-y-3 pt-2 border-t border-white/5">
        <div className="grid grid-cols-1 gap-3">
          <div className="space-y-1.5">
            <label className="text-[9px] font-black uppercase text-white/40">Full Name (Batting)</label>
            <Input 
              value={matchState?.teams.batting.name || ''} 
              onChange={(e) => handleUpdate('batting', 'name', e.target.value)}
              className="h-8 bg-black/40 border-white/5 text-[11px]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-[9px] font-black uppercase text-white/40">Short Name</label>
            <Input 
              value={matchState?.teams.batting.shortName || ''} 
              onChange={(e) => handleUpdate('batting', 'shortName', e.target.value)}
              className="h-8 bg-black/40 border-white/5 text-[11px] font-mono uppercase"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[9px] font-black uppercase text-white/40">Color</label>
            <div className="flex gap-2">
              <input 
                type="color" 
                value={matchState?.teams.batting.colors?.primary || '#ffffff'} 
                onChange={(e) => {
                  const colors = { ...matchState?.teams.batting.colors, primary: e.target.value };
                  handleUpdate('batting', 'colors', colors);
                }}
                className="w-full h-8 bg-black/40 border-white/5 rounded cursor-pointer"
              />
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-white/5"></div>

        <div className="grid grid-cols-1 gap-3">
          <div className="space-y-1.5">
            <label className="text-[9px] font-black uppercase text-white/40">Full Name (Bowling)</label>
            <Input 
              value={matchState?.teams.bowling.name || ''} 
              onChange={(e) => handleUpdate('bowling', 'name', e.target.value)}
              className="h-8 bg-black/40 border-white/5 text-[11px]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-[9px] font-black uppercase text-white/40">Short Name</label>
            <Input 
              value={matchState?.teams.bowling.shortName || ''} 
              onChange={(e) => handleUpdate('bowling', 'shortName', e.target.value)}
              className="h-8 bg-black/40 border-white/5 text-[11px] font-mono uppercase"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[9px] font-black uppercase text-white/40">Color</label>
            <div className="flex gap-2">
              <input 
                type="color" 
                value={matchState?.teams.bowling.colors?.primary || '#00ff9c'} 
                onChange={(e) => {
                  const colors = { ...matchState?.teams.bowling.colors, primary: e.target.value };
                  handleUpdate('bowling', 'colors', colors);
                }}
                className="w-full h-8 bg-black/40 border-white/5 rounded cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      <Button 
        variant="ghost" 
        size="sm" 
        className="w-full h-8 border border-white/10 text-[9px] font-black uppercase tracking-wider hover:bg-white hover:text-black mt-2"
        onClick={() => toast.success("Configuration Synced")}
      >
        <Save className="w-3 h-3 mr-2" />
        Sync Parameters
      </Button>
    </div>
  );
};
