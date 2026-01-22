import React, { useState, useEffect, useRef, useCallback } from "react";
import SimulationContainer from "./SimulationContainer";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function ProjectileMotionCompare() {
  // State
  const [height, setHeight] = useState(80); // m
  const [velocityX, setVelocityX] = useState(20); // m/s
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [showGrid, setShowGrid] = useState(true);
  const [showTrace, setShowTrace] = useState(true);
  
  const requestRef = useRef<number>(0);
  const startTimeRef = useRef<number | null>(null);

  // Physics constants
  const GRAVITY = 9.8;
  const VIEWBOX_WIDTH = 800;
  const VIEWBOX_HEIGHT = 500;
  const GROUND_Y = 450;
  const PIXELS_PER_METER = 4;
  const BALL_RADIUS = 10;

  // Reset simulation
  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setTime(0);
    startTimeRef.current = null;
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
    }
  }, []);

  // Animation loop
  const animate = useCallback((timestamp: number) => {
    if (!startTimeRef.current) startTimeRef.current = timestamp;
    
    const deltaTime = (timestamp - startTimeRef.current) / 1000; // seconds
    
    // y = 1/2 * g * t^2
    const currentY = 0.5 * GRAVITY * deltaTime * deltaTime;
    
    if (currentY <= height) {
      setTime(deltaTime);
      requestRef.current = requestAnimationFrame(animate);
    } else {
      // Hit the ground
      const impactTime = Math.sqrt(2 * height / GRAVITY);
      setTime(impactTime);
      setIsPlaying(false);
    }
  }, [height]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    } else {
      if (time > 0 && 0.5 * GRAVITY * time * time >= height) handleReset();
      setIsPlaying(true);
      startTimeRef.current = performance.now() - time * 1000;
      requestRef.current = requestAnimationFrame(animate);
    }
  };

  useEffect(() => {
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  // Calculate positions
  const startY = GROUND_Y - height * PIXELS_PER_METER;
  const dropY = startY + 0.5 * GRAVITY * time * time * PIXELS_PER_METER;
  const projectileX = 100 + velocityX * time * PIXELS_PER_METER;

  // Generate trace points
  const tracePoints = [];
  if (showTrace) {
    const step = 0.1; // seconds
    for (let t = 0; t <= time; t += step) {
      const y = startY + 0.5 * GRAVITY * t * t * PIXELS_PER_METER;
      const x = 100 + velocityX * t * PIXELS_PER_METER;
      tracePoints.push({ x, y, t });
    }
  }

  return (
    <SimulationContainer
      title="方案 A：平抛 vs 自由落体"
      description="对比观察平抛运动与自由落体运动在竖直方向上的等时性"
      isPlaying={isPlaying}
      onTogglePlay={handleTogglePlay}
      onReset={handleReset}
      controls={
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>下落高度 h (m)</Label>
              <span className="font-mono text-sm text-muted-foreground">{height} m</span>
            </div>
            <Slider
              value={[height]}
              min={20}
              max={100}
              step={1}
              onValueChange={(v) => {
                setHeight(v[0]);
                handleReset();
              }}
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>平抛初速度 v₀ (m/s)</Label>
              <span className="font-mono text-sm text-muted-foreground">{velocityX} m/s</span>
            </div>
            <Slider
              value={[velocityX]}
              min={10}
              max={50}
              step={1}
              onValueChange={(v) => {
                setVelocityX(v[0]);
                handleReset();
              }}
              className="[&>.relative>.absolute]:bg-violet-500"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <Label htmlFor="grid">显示水平辅助线</Label>
            <Switch
              id="grid"
              checked={showGrid}
              onCheckedChange={setShowGrid}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <Label htmlFor="trace">显示运动轨迹</Label>
            <Switch
              id="trace"
              checked={showTrace}
              onCheckedChange={setShowTrace}
            />
          </div>
        </div>
      }
    >
      <div className="w-full h-full min-h-[500px] bg-slate-50 rounded-lg border border-slate-200 relative overflow-hidden">
        <svg viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`} className="w-full h-full">
          {/* Ground */}
          <rect x="0" y={GROUND_Y} width={VIEWBOX_WIDTH} height={VIEWBOX_HEIGHT - GROUND_Y} fill="#e2e8f0" />
          <line x1="0" y1={GROUND_Y} x2={VIEWBOX_WIDTH} y2={GROUND_Y} stroke="#cbd5e1" strokeWidth="2" />

          {/* Grid Lines */}
          {showGrid && (
            <line 
              x1="0" 
              y1={dropY} 
              x2={VIEWBOX_WIDTH} 
              y2={dropY} 
              stroke="#94a3b8" 
              strokeWidth="1" 
              strokeDasharray="5,5" 
            />
          )}

          {/* Trace */}
          {showTrace && tracePoints.map((p, i) => (
            <g key={i}>
              {/* Free Fall Trace */}
              <circle cx="50" cy={p.y} r="2" fill="#94a3b8" />
              {/* Projectile Trace */}
              <circle cx={p.x} cy={p.y} r="2" fill="#94a3b8" />
            </g>
          ))}

          {/* Free Fall Ball (Left) */}
          <g transform={`translate(50, ${dropY})`}>
            <circle r={BALL_RADIUS} fill="#ef4444" />
            <text x="-20" y="5" textAnchor="end" fontSize="12" fill="#ef4444" fontWeight="bold">A</text>
          </g>

          {/* Projectile Ball (Right) */}
          <g transform={`translate(${projectileX}, ${dropY})`}>
            <circle r={BALL_RADIUS} fill="#8b5cf6" />
            <text x="20" y="5" textAnchor="start" fontSize="12" fill="#8b5cf6" fontWeight="bold">B</text>
          </g>

          {/* Platform */}
          <rect x="0" y={startY} width="120" height="10" fill="#64748b" />
          
          {/* Labels */}
          <text x="50" y={startY - 20} textAnchor="middle" fontSize="12" fill="#64748b">自由落体</text>
          <text x="100" y={startY - 20} textAnchor="start" fontSize="12" fill="#64748b">平抛运动 (v₀={velocityX}m/s)</text>
        </svg>
      </div>
    </SimulationContainer>
  );
}
