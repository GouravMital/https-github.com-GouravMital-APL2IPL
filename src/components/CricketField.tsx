import React, { useRef, useEffect, useState } from 'react';
import { Stage, Layer, Circle, Text, Line, Group } from 'react-konva';
import { useTacticsStore } from '../store';
import { toast } from 'sonner';
import { Users } from 'lucide-react';

export const CricketField: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 400, height: 400 });
  const { matchState, updateFieldPosition, fieldPositions } = useTacticsStore();
  
  // Use the fieldPositions from store as these are the ones the user can manipulate
  const fielders = fieldPositions;

  const bowlColor = matchState?.teams?.bowling?.colors?.primary || "#00ff9c";
  const batColor = matchState?.teams?.batting?.colors?.primary || "#ffffff";
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const size = Math.min(containerRef.current.offsetWidth, containerRef.current.offsetHeight) || 400;
        setDimensions({ width: size, height: size });
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const centerX = dimensions.width / 2;
  const centerY = dimensions.height / 2;
  const radius = dimensions.width * 0.45;

  const [hoveredFielder, setHoveredFielder] = useState<string | null>(null);

  const handleFielderClick = (name: string) => {
    toast(`Fielder Focus: ${name}`, {
      description: "Ready for position adjustment or tactical assignment.",
      icon: <Users className="w-4 h-4" />
    });
  };

  const handleWheel = (e: any) => {
    e.evt.preventDefault();
    const scaleBy = 1.1;
    const stage = e.target.getStage();
    const oldScale = stage.scaleX();
    const pointer = stage.getPointerPosition();

    const mousePointTo = {
      x: (pointer.x - stage.x()) / oldScale,
      y: (pointer.y - stage.y()) / oldScale,
    };

    const newScale = e.evt.deltaY < 0 ? oldScale * scaleBy : oldScale / scaleBy;
    
    // Limits
    if (newScale < 0.5 || newScale > 3) return;

    setScale(newScale);
    setPosition({
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    });
  };

  return (
    <div ref={containerRef} className="w-full h-full min-h-[400px] flex items-center justify-center bg-[#05070a] rounded-xl overflow-hidden relative border border-white/5 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
      {/* Stadium Vignette */}
      <div className="absolute inset-0 bg-radial-gradient from-transparent via-transparent to-black pointer-events-none z-10 opacity-60" />
      
      <Stage 
        width={dimensions.width} 
        height={dimensions.height}
        draggable
        onWheel={handleWheel}
        scaleX={scale}
        scaleY={scale}
        x={position.x}
        y={position.y}
        onDragEnd={(e) => {
          setPosition({ x: e.target.x(), y: e.target.y() });
        }}
      >
        <Layer>
          {/* Grass Texture Pattern (Simulated with lines) */}
          <Group opacity={0.05}>
            {Array.from({ length: 40 }).map((_, i) => (
              <Line
                key={`grid-v-${i}`}
                points={[i * (dimensions.width / 40), 0, i * (dimensions.width / 40), dimensions.height]}
                stroke={bowlColor}
                strokeWidth={0.5}
              />
            ))}
            {Array.from({ length: 40 }).map((_, i) => (
              <Line
                key={`grid-h-${i}`}
                points={[0, i * (dimensions.height / 40), dimensions.width, i * (dimensions.height / 40)]}
                stroke={bowlColor}
                strokeWidth={0.5}
              />
            ))}
          </Group>

          {/* Outfield */}
          <Circle x={centerX} y={centerY} radius={radius} fill="#0d1117" stroke={bowlColor} strokeWidth={1} dash={[5, 5]} opacity={0.1} />
          <Circle x={centerX} y={centerY} radius={radius + 10} stroke={bowlColor} strokeWidth={4} opacity={0.05} />
          
          {/* Inner Circle (30-yard circle) */}
          <Circle x={centerX} y={centerY} radius={radius * 0.6} stroke={bowlColor} strokeWidth={1.5} dash={[8, 8]} opacity={0.3} />
          
          {/* Pitch */}
          <Group x={centerX} y={centerY}>
             <Line
                points={[-12, -45, 12, -45, 12, 45, -12, 45]}
                closed
                fill="#1e293b"
                stroke={batColor}
                strokeWidth={1}
                opacity={0.6}
             />
             {/* Stumps */}
             <Line points={[-6, -45, 6, -45]} stroke={batColor} strokeWidth={3} />
             <Line points={[-6, 45, 6, 45]} stroke={batColor} strokeWidth={3} />
          </Group>

          {/* Boundaries */}
          <Circle x={centerX} y={centerY} radius={radius} stroke={bowlColor} strokeWidth={1} opacity={0.3} />

          {/* Fielders */}
          {fielders.map((fielder) => {
            const isHovered = hoveredFielder === fielder.id;
            return (
              <Group
                key={fielder.id}
                x={centerX + (fielder.x / 100) * radius}
                y={centerY + (fielder.y / 100) * radius}
                draggable
                onMouseEnter={() => {
                  setHoveredFielder(fielder.id);
                  document.body.style.cursor = 'grab';
                }}
                onMouseLeave={() => {
                  setHoveredFielder(null);
                  document.body.style.cursor = 'default';
                }}
                onDragStart={() => {
                  document.body.style.cursor = 'grabbing';
                }}
                onClick={() => handleFielderClick(fielder.name)}
                onTap={() => handleFielderClick(fielder.name)}
                onDragEnd={(e) => {
                  document.body.style.cursor = 'grab';
                  const x = ((e.target.x() - centerX) / radius) * 100;
                  const y = ((e.target.y() - centerY) / radius) * 100;
                  updateFieldPosition(fielder.id, x, y);
                  toast.info(`${fielder.name} repositioned`, {
                    duration: 1500,
                  });
                }}
              >
                <Circle 
                  radius={isHovered ? 12 : 10} 
                  fill={isHovered ? 'white' : bowlColor} 
                  shadowBlur={isHovered ? 20 : 15} 
                  shadowColor={bowlColor} 
                  stroke={isHovered ? bowlColor : "white"} 
                  strokeWidth={isHovered ? 2 : 1} 
                  scaleX={isHovered ? 1.1 : 1}
                  scaleY={isHovered ? 1.1 : 1}
                />
                <Text
                  text={fielder.name.split(' ').pop()?.toUpperCase() || ''}
                  fontSize={isHovered ? 11 : 9}
                  fontFamily="JetBrains Mono"
                  fill={isHovered ? 'white' : bowlColor}
                  y={isHovered ? 18 : 15}
                  align="center"
                  width={100}
                  offsetX={50}
                  fontStyle="bold"
                  opacity={isHovered ? 1 : 0.8}
                />
              </Group>
            );
          })}
        </Layer>
      </Stage>
      <div className="absolute top-4 left-4 flex flex-col gap-1 pointer-events-none">
        <span className="text-[10px] font-mono font-bold uppercase tracking-widest opacity-60" style={{ color: bowlColor }}>Field Sector A-1</span>
        <span className="text-xl font-black tracking-tighter text-white">360° POSITIONING</span>
      </div>
      <div className="absolute bottom-4 right-4 flex flex-col items-end pointer-events-none">
        <p className="text-[10px] mono uppercase text-[#8e9299]">Win Prob Delta</p>
        <div className="flex gap-1 mt-1 items-end">
          <div className="w-2 h-3" style={{ backgroundColor: bowlColor }}></div>
          <div className="w-2 h-5" style={{ backgroundColor: bowlColor }}></div>
          <div className="w-2 h-8 opacity-40" style={{ backgroundColor: bowlColor }}></div>
          <div className="w-2 h-6 opacity-40" style={{ backgroundColor: bowlColor }}></div>
        </div>
      </div>
    </div>
  );
};
