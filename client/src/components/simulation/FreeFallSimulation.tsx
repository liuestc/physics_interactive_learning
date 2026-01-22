import React, { useState, useEffect, useRef, useCallback } from "react";
import SimulationContainer from "./SimulationContainer";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function FreeFallSimulation() {
  // State
  const [height, setHeight] = useState(100); // meters
  const [gravity, setGravity] = useState(9.8); // m/s^2
  const [showVectors, setShowVectors] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  
  const requestRef = useRef<number>(0);
  const startTimeRef = useRef<number | null>(null);
  const previousTimeRef = useRef<number>(0);

  // Physics constants
  const VIEWBOX_HEIGHT = 500;
  const VIEWBOX_WIDTH = 800;
  const GROUND_Y = 450;
  const PIXELS_PER_METER = 3;
  const BALL_RADIUS = 15;

  // Reset simulation
  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setTime(0);
    startTimeRef.current = null;
    previousTimeRef.current = 0;
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
    }
  }, []);

  // Toggle play/pause
  const handleTogglePlay = () => {
    setIsPlaying(!isPlaying);
    if (!isPlaying) {
      previousTimeRef.current = time;
      startTimeRef.current = performance.now() - time * 1000;
      requestRef.current = requestAnimationFrame(animate);
    } else {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    }
  };

  // Animation loop
  const animate = useCallback((timestamp: number) => {
    if (!startTimeRef.current) startTimeRef.current = timestamp;
    
    const deltaTime = (timestamp - startTimeRef.current) / 1000; // seconds
    
    // Calculate current position
    // y = 1/2 * g * t^2
    const currentY = 0.5 * gravity * deltaTime * deltaTime;
    
    if (currentY <= height) {
      setTime(deltaTime);
      requestRef.current = requestAnimationFrame(animate);
    } else {
      // Hit the ground
      const impactTime = Math.sqrt(2 * height / gravity);
      setTime(impactTime);
      setIsPlaying(false);
    }
  }, [gravity, height]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  // Calculate ball position for SVG
  const startY = GROUND_Y - height * PIXELS_PER_METER;
  const dropDistance = 0.5 * gravity * time * time;
  const currentY = startY + dropDistance * PIXELS_PER_METER;
  const velocity = gravity * time;
  const vectorLength = velocity * 3; // Scale for visibility

  return (
    <SimulationContainer
      title="自由落体运动"
      description="探究物体只受重力作用下的运动规律"
      isPlaying={isPlaying}
      onTogglePlay={handleTogglePlay}
      onReset={handleReset}
      controls={
        <>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>下落高度 (m)</Label>
                <span className="text-sm font-mono text-muted-foreground">{height}m</span>
              </div>
              <Slider
                value={[height]}
                min={10}
                max={140}
                step={1}
                onValueChange={(v) => {
                  setHeight(v[0]);
                  handleReset();
                }}
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>重力加速度 (m/s²)</Label>
                <span className="text-sm font-mono text-muted-foreground">{gravity}</span>
              </div>
              <Slider
                value={[gravity]}
                min={1.6} // Moon
                max={24.8} // Jupiter
                step={0.1}
                onValueChange={(v) => {
                  setGravity(v[0]);
                  handleReset();
                }}
              />
              <div className="flex gap-2 text-xs text-muted-foreground">
                <span className="cursor-pointer hover:text-primary" onClick={() => { setGravity(9.8); handleReset(); }}>地球(9.8)</span>
                <span className="cursor-pointer hover:text-primary" onClick={() => { setGravity(1.6); handleReset(); }}>月球(1.6)</span>
                <span className="cursor-pointer hover:text-primary" onClick={() => { setGravity(3.7); handleReset(); }}>火星(3.7)</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between pt-2">
              <Label htmlFor="vectors">显示速度矢量</Label>
              <Switch
                id="vectors"
                checked={showVectors}
                onCheckedChange={setShowVectors}
              />
            </div>
          </div>
        </>
      }
      charts={
        <div className="space-y-2 text-sm">
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">当前速度</span>
            <span className="font-mono text-primary">{(gravity * time).toFixed(2)} m/s</span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">下落距离</span>
            <span className="font-mono text-primary">{(0.5 * gravity * time * time).toFixed(2)} m</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">下落时间</span>
            <span className="font-mono text-foreground">{time.toFixed(2)} s</span>
          </div>
        </div>
      }
    >
      <div className="w-full h-full min-h-[500px] bg-slate-50 rounded-lg border border-slate-200 relative overflow-hidden">
        <svg 
          viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`} 
          className="w-full h-full absolute inset-0"
          preserveAspectRatio="xMidYMax meet"
        >
          {/* Ground */}
          <line 
            x1="0" 
            y1={GROUND_Y} 
            x2={VIEWBOX_WIDTH} 
            y2={GROUND_Y} 
            stroke="#334155" 
            strokeWidth="4" 
          />
          <rect 
            x="0" 
            y={GROUND_Y} 
            width={VIEWBOX_WIDTH} 
            height={VIEWBOX_HEIGHT - GROUND_Y} 
            fill="#e2e8f0" 
          />
          
          {/* Height Markers */}
          {Array.from({ length: Math.floor(height / 10) + 1 }).map((_, i) => {
            const h = i * 10;
            const y = GROUND_Y - h * PIXELS_PER_METER;
            return (
              <g key={h}>
                <line 
                  x1="40" 
                  y1={y} 
                  x2="50" 
                  y2={y} 
                  stroke="#64748b" 
                  strokeWidth="2" 
                />
                <text 
                  x="35" 
                  y={y + 4} 
                  textAnchor="end" 
                  fill="#64748b" 
                  fontSize="12" 
                  fontFamily="monospace"
                >
                  {h}m
                </text>
              </g>
            );
          })}

          {/* Ball */}
          <circle 
            cx={VIEWBOX_WIDTH / 2} 
            cy={currentY} 
            r={BALL_RADIUS} 
            fill="#0284c7" 
            stroke="#0369a1"
            strokeWidth="2"
          />

          {/* Velocity Vector */}
          {showVectors && vectorLength > 0 && (
            <g transform={`translate(${VIEWBOX_WIDTH / 2}, ${currentY})`}>
              <line 
                x1="0" 
                y1="0" 
                x2="0" 
                y2={vectorLength} 
                stroke="#7c3aed" 
                strokeWidth="3" 
                markerEnd="url(#arrowhead)"
              />
              <text 
                x="10" 
                y={vectorLength / 2} 
                fill="#7c3aed" 
                fontSize="14" 
                fontWeight="bold"
              >
                v = {velocity.toFixed(1)} m/s
              </text>
            </g>
          )}

          {/* Definitions */}
          <defs>
            <marker 
              id="arrowhead" 
              markerWidth="10" 
              markerHeight="7" 
              refX="9" 
              refY="3.5" 
              orient="auto"
            >
              <polygon points="0 0, 10 3.5, 0 7" fill="#7c3aed" />
            </marker>
          </defs>
        </svg>
        
        {/* Info Overlay */}
        <div className="absolute top-4 right-4 bg-white/80 backdrop-blur-sm p-3 rounded-md border border-slate-200 shadow-sm">
          <div className="font-mono text-sm text-slate-700">
            t = {time.toFixed(2)} s
          </div>
          <div className="font-mono text-sm text-slate-700">
            h = {(height - 0.5 * gravity * time * time).toFixed(1)} m
          </div>
        </div>
      </div>
    </SimulationContainer>
  );
}
