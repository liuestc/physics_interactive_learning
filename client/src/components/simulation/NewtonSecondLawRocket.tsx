import React, { useState, useEffect, useRef, useCallback } from "react";
import SimulationContainer from "./SimulationContainer";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Rocket, RotateCcw } from "lucide-react";

export default function NewtonSecondLawRocket() {
  // State
  const [mass, setMass] = useState(1000); // kg
  const [thrust, setThrust] = useState(5000); // N
  const [isPlaying, setIsPlaying] = useState(false);
  const [velocity, setVelocity] = useState(0); // m/s
  const [position, setPosition] = useState(0); // m
  
  const requestRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  // Physics constants
  const ACCELERATION = thrust / mass;
  const MAX_POS = 10000; // m (end of screen)

  // Reset simulation
  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setVelocity(0);
    setPosition(0);
    lastTimeRef.current = 0;
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
    }
  }, []);

  // Animation loop
  const animate = useCallback((timestamp: number) => {
    if (!lastTimeRef.current) lastTimeRef.current = timestamp;
    
    const deltaTime = (timestamp - lastTimeRef.current) / 1000; // seconds
    lastTimeRef.current = timestamp;
    
    // v = v0 + at
    // x = x0 + vt
    setVelocity(v => {
      const newV = v + ACCELERATION * deltaTime;
      setPosition(p => p + newV * deltaTime);
      return newV;
    });
    
    requestRef.current = requestAnimationFrame(animate);
  }, [ACCELERATION]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      lastTimeRef.current = 0;
    } else {
      setIsPlaying(true);
      requestRef.current = requestAnimationFrame(animate);
    }
  };

  useEffect(() => {
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  // Visuals
  // Map position 0-10000m to 0-100% of screen width (looping background)
  const bgOffset = -(position % 2000) / 2000 * 100; 
  
  return (
    <SimulationContainer
      title="方案 B：太空火箭"
      description="在无重力环境中，控制引擎推力，体验加速度与质量的关系"
      isPlaying={isPlaying}
      onTogglePlay={handleTogglePlay}
      onReset={handleReset}
      controls={
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>火箭质量 m (kg)</Label>
              <span className="font-mono text-sm text-muted-foreground">{mass} kg</span>
            </div>
            <Slider
              value={[mass]}
              min={500}
              max={5000}
              step={100}
              onValueChange={(v) => setMass(v[0])}
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>引擎推力 F (N)</Label>
              <span className="font-mono text-sm text-muted-foreground">{thrust} N</span>
            </div>
            <Slider
              value={[thrust]}
              min={0}
              max={20000}
              step={500}
              onValueChange={(v) => setThrust(v[0])}
              className="[&>.relative>.absolute]:bg-orange-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900 text-white p-3 rounded text-center">
              <div className="text-xs text-slate-400">加速度 a</div>
              <div className="font-mono text-xl font-bold text-orange-400">{ACCELERATION.toFixed(2)}</div>
              <div className="text-xs text-slate-500">m/s²</div>
            </div>
            <div className="bg-slate-900 text-white p-3 rounded text-center">
              <div className="text-xs text-slate-400">速度 v</div>
              <div className="font-mono text-xl font-bold text-blue-400">{velocity.toFixed(1)}</div>
              <div className="text-xs text-slate-500">m/s</div>
            </div>
          </div>
        </div>
      }
    >
      <div className="w-full h-full min-h-[400px] bg-slate-950 rounded-lg border border-slate-800 relative overflow-hidden">
        {/* Starfield Background */}
        <div 
          className="absolute inset-0 w-[200%] h-full flex"
          style={{ transform: `translateX(${bgOffset}%)` }}
        >
          <div className="w-1/2 h-full relative">
            {Array.from({ length: 50 }).map((_, i) => (
              <div 
                key={i}
                className="absolute bg-white rounded-full opacity-60"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  width: Math.random() * 3 + 'px',
                  height: Math.random() * 3 + 'px',
                }}
              />
            ))}
          </div>
          <div className="w-1/2 h-full relative">
            {Array.from({ length: 50 }).map((_, i) => (
              <div 
                key={`copy-${i}`}
                className="absolute bg-white rounded-full opacity-60"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  width: Math.random() * 3 + 'px',
                  height: Math.random() * 3 + 'px',
                }}
              />
            ))}
          </div>
        </div>

        {/* Rocket */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transform transition-transform duration-100">
          <div className="relative">
            {/* Flame */}
            {thrust > 0 && (
              <div 
                className="absolute right-full top-1/2 -translate-y-1/2 w-16 h-8 bg-orange-500 rounded-l-full blur-sm animate-pulse origin-right"
                style={{ transform: `scaleX(${thrust / 20000})` }}
              />
            )}
            {/* Body */}
            <svg width="100" height="60" viewBox="0 0 100 60" className="drop-shadow-lg">
              <path d="M0,15 L70,15 L100,30 L70,45 L0,45 L10,30 Z" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" />
              <path d="M40,25 L50,25 L50,35 L40,35 Z" fill="#0f172a" />
              <path d="M10,15 L0,0 L30,15 Z" fill="#ef4444" />
              <path d="M10,45 L0,60 L30,45 Z" fill="#ef4444" />
            </svg>
            
            {/* Force Vector */}
            {thrust > 0 && (
              <div className="absolute left-full top-1/2 -translate-y-1/2 ml-4 flex items-center gap-2">
                <div 
                  className="h-1 bg-orange-500 rounded-full"
                  style={{ width: `${Math.min(150, thrust / 100)}px` }}
                />
                <span className="text-orange-500 font-bold text-xs">F</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </SimulationContainer>
  );
}
