import React from 'react';
import { useTacticsStore } from '../store';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { UserPlus, UserMinus, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

export const PlayerPool: React.FC = () => {
  const { availablePlayers, fieldPositions, addFielderToPitch, removeFielderFromPitch, matchState } = useTacticsStore();
  
  const bowlColor = matchState?.teams?.bowling?.colors?.primary || "#1e293b";

  const handleTogglePlayer = (player: any) => {
    const isOnPitch = fieldPositions.some(f => f.id === player.id);
    if (isOnPitch) {
      removeFielderFromPitch(player.id);
      toast.info(`${player.name} removed from pitch`);
    } else {
      if (fieldPositions.length >= 11) {
        toast.error("Pitch limit reached", {
          description: "A maximum of 11 players can be on the pitch."
        });
        return;
      }
      addFielderToPitch(player);
      toast.success(`${player.name} added to pitch`, {
        description: "Position them by dragging on the field."
      });
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-3 min-h-0">
      <div className="flex items-center justify-between">
        <h3 className="text-[11px] font-black uppercase text-white/40 tracking-wider flex items-center gap-2">
          <ShieldCheck className="w-3 h-3" style={{ color: bowlColor }} />
          Squad Reserves
        </h3>
        <Badge variant="outline" className="text-[9px] font-mono border-white/10 text-white/50">
          {fieldPositions.length}/11 ON FIELD
        </Badge>
      </div>

      <div className="flex-1 overflow-y-auto pr-1 space-y-2 custom-scrollbar">
        {availablePlayers.map((player) => {
          const isOnPitch = fieldPositions.some(f => f.id === player.id);
          return (
            <Card 
              key={player.id} 
              className={`bg-[#0a0c10] border-white/5 hover:border-white/20 transition-all cursor-pointer group ${isOnPitch ? 'ring-1' : 'opacity-80'}`}
              style={{ ringColor: isOnPitch ? bowlColor : 'transparent' } as any}
              onClick={() => handleTogglePlayer(player)}
            >
              <CardContent className="p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 overflow-hidden">
                  <div 
                    className="w-1.5 h-8 rounded-full shrink-0" 
                    style={{ backgroundColor: isOnPitch ? bowlColor : '#334155' }} 
                  />
                  <div className="overflow-hidden">
                    <p className="text-[11px] font-bold text-white truncate group-hover:text-white transition-colors">
                      {player.name}
                    </p>
                    <p className="text-[9px] font-mono text-[#8e9299] uppercase tracking-tighter">
                      {player.role} • {player.bowlingStyle !== 'None' ? player.bowlingStyle : player.battingStyle}
                    </p>
                  </div>
                </div>
                
                <button 
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                    isOnPitch 
                      ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                      : 'bg-white/5 text-white/40 hover:bg-white/10 border border-white/10'
                  }`}
                >
                  {isOnPitch ? <UserMinus className="w-3 h-3" /> : <UserPlus className="w-3 h-3" />}
                </button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
