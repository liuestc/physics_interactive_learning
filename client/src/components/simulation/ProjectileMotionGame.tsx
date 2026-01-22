import React, { useState, useEffect, useRef, useCallback } from "react";
import SimulationContainer from "./SimulationContainer";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Target, Trophy } from "lucide-react";

export default function ProjectileMotionGame() {
  // State
  const [angle, setAngle] = useState(45); // degrees
  const [velocity, setVelocity] = useState(50); // m/s
  const [targetDist, setTargetDist] = useState(200); // m
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState("");
  
  const requestRef = useRef<number>(0);
  const startTimeRef = useRef<number | null>(null);

  // Physics constants
  const GRAVITY = 9.8;
  const VIEWBOX_WIDTH = 800;
  const VIEWBOX_HEIGHT = 400;
  const GROUND_Y = 350;
  const PIXELS_PER_METER = 2; // Scale down for larger distances
  const CANNON_X = 50;
  const CANNON_Y = GROUND_Y - 20;

  // Reset simulation
  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setTime(0);
    setMessage("");
    startTimeRef.current = null;
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
    }
  }, []);

  // New Game
  const handleNewGame = () => {
    setTargetDist(Math.floor(Math.random() * 200) + 100); // Random distance 100-300m
    handleReset();
    setMessage("目标已刷新！");
  };

  // Animation loop
  const animate = useCallback((timestamp: number) => {
    if (!startTimeRef.current) startTimeRef.current = timestamp;
    
    const deltaTime = (timestamp - startTimeRef.current) / 1000 * 2; // 2x speed
    
    const rad = angle * Math.PI / 180;
    const vx = velocity * Math.cos(rad);
    const vy = velocity * Math.sin(rad);
    
    // x = v0 * cos(theta) * t
    // y = v0 * sin(theta) * t - 0.5 * g * t^2
    const x = vx * deltaTime;
    const y = vy * deltaTime - 0.5 * GRAVITY * deltaTime * deltaTime;
    
    if (y >= -20) { // Not hit ground yet (y is relative to cannon muzzle)
      setTime(deltaTime);
      requestRef.current = requestAnimationFrame(animate);
    } else {
      // Hit ground
      setIsPlaying(false);
      const finalX = x;
      const dist = Math.abs(finalX - targetDist);
      
      if (dist < 10) {
        setScore(s => s + 100);
        setMessage("🎯 完美命中！得分 +100");
      } else if (dist < 30) {
        setScore(s => s + 50);
        setMessage("👌 接近了！得分 +50");
      } else {
        setMessage("❌ 未命中，请调整角度或速度");
      }
    }
  }, [angle, velocity, targetDist]);

  const handleFire = () => {
    if (isPlaying) return;
    handleReset();
    setIsPlaying(true);
    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  // Calculate ball position
  const rad = angle * Math.PI / 180;
  const vx = velocity * Math.cos(rad);
  const vy = velocity * Math.sin(rad);
  const currentX = CANNON_X + vx * time * PIXELS_PER_METER;
  const currentY = CANNON_Y - (vy * time - 0.5 * GRAVITY * time * time) * PIXELS_PER_METER;

  // Target position
  const targetX = CANNON_X + targetDist * PIXELS_PER_METER;

  return (
    <SimulationContainer
      title="方案 B：大炮打靶挑战"
      description="调整发射角度和初速度，尝试击中随机距离的目标"
      isPlaying={isPlaying}
      controls={
        <div className="space-y-6">
          <div className="flex items-center justify-between bg-slate-100 p-3 rounded border border-slate-200">
            <div className="flex items-center gap-2">
              <Trophy className="text-yellow-500 h-5 w-5" />
              <span className="font-bold text-slate-700">得分: {score}</span>
            </div>
            <Button size="sm" variant="outline" onClick={handleNewGame}>
              <Target className="mr-2 h-4 w-4" /> 刷新目标
            </Button>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>发射角度 (°)</Label>
              <span className="font-mono text-sm text-muted-foreground">{angle}°</span>
            </div>
            <Slider
              value={[angle]}
              min={0}
              max={90}
              step={1}
              onValueChange={(v) => setAngle(v[0])}
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>初速度 (m/s)</Label>
              <span className="font-mono text-sm text-muted-foreground">{velocity} m/s</span>
            </div>
            <Slider
              value={[velocity]}
              min={10}
              max={100}
              step={1}
              onValueChange={(v) => setVelocity(v[0])}
              className="[&>.relative>.absolute]:bg-red-500"
            />
          </div>

          <Button className="w-full" size="lg" onClick={handleFire} disabled={isPlaying}>
            {isPlaying ? "飞行中..." : "发射大炮 !"}
          </Button>

          {message && (
            <div className={`text-center font-bold p-2 rounded ${message.includes("命中") ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"}`}>
              {message}
            </div>
          )}
        </div>
      }
    >
      <div className="w-full h-full min-h-[400px] bg-sky-100 rounded-lg border border-sky-200 relative overflow-hidden">
        <svg viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`} className="w-full h-full">
          {/* Sky Gradient */}
          <defs>
            <linearGradient id="skyGradient" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#bae6fd" />
              <stop offset="100%" stopColor="#e0f2fe" />
            </linearGradient>
          </defs>
          <rect width={VIEWBOX_WIDTH} height={VIEWBOX_HEIGHT} fill="url(#skyGradient)" />

          {/* Ground */}
          <rect x="0" y={GROUND_Y} width={VIEWBOX_WIDTH} height={VIEWBOX_HEIGHT - GROUND_Y} fill="#22c55e" />
          <line x1="0" y1={GROUND_Y} x2={VIEWBOX_WIDTH} y2={GROUND_Y} stroke="#16a34a" strokeWidth="4" />

          {/* Target */}
          <g transform={`translate(${targetX}, ${GROUND_Y})`}>
            <rect x="-15" y="-5" width="30" height="5" fill="#ef4444" />
            <rect x="-2" y="-20" width="4" height="20" fill="#64748b" />
            <circle cx="0" cy="-20" r="15" fill="#ef4444" stroke="white" strokeWidth="2" />
            <circle cx="0" cy="-20" r="10" fill="white" />
            <circle cx="0" cy="-20" r="5" fill="#ef4444" />
            <text x="0" y="20" textAnchor="middle" fontSize="12" fill="#15803d" fontWeight="bold">{targetDist}m</text>
          </g>

          {/* Cannon */}
          <g transform={`translate(${CANNON_X}, ${CANNON_Y})`}>
            {/* Wheel */}
            <circle cx="0" cy="10" r="15" fill="#475569" stroke="#1e293b" strokeWidth="2" />
            {/* Barrel */}
            <g transform={`rotate(${-angle})`}>
              <rect x="-5" y="-10" width="60" height="20" rx="2" fill="#1e293b" />
            </g>
          </g>

          {/* Projectile */}
          {isPlaying && (
            <circle cx={currentX} cy={currentY} r="6" fill="#1e293b" />
          )}
          
          {/* Trajectory Hint (Previous shot) */}
          {!isPlaying && time > 0 && (
             <path 
               d={`M ${CANNON_X} ${CANNON_Y} Q ${CANNON_X + (currentX - CANNON_X)/2} ${CANNON_Y - (CANNON_Y - currentY)*2} ${currentX} ${currentY}`}
               fill="none"
               stroke="#94a3b8"
               strokeWidth="2"
               strokeDasharray="5,5"
             />
          )}
        </svg>
      </div>
    </SimulationContainer>
  );
}
