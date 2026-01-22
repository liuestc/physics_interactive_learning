import React, { useState, useEffect, useRef, useCallback } from "react";
import SimulationContainer from "./SimulationContainer";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Play, RotateCcw } from "lucide-react";

export default function NewtonSecondLawLab() {
  // State
  const [massCart, setMassCart] = useState(0.5); // kg (cart only)
  const [massWeights, setMassWeights] = useState(0); // kg (added weights)
  const [force, setForce] = useState(1); // N (pulling force)
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [displacement, setDisplacement] = useState(0);
  
  const requestRef = useRef<number>(0);
  const startTimeRef = useRef<number | null>(null);

  // Physics constants
  const TRACK_LENGTH = 800; // pixels
  const PIXELS_PER_METER = 200; // 1m = 200px
  const TOTAL_MASS = massCart + massWeights;
  const ACCELERATION = force / TOTAL_MASS;
  const MAX_DISTANCE = 3.5; // meters

  // Reset simulation
  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setTime(0);
    setDisplacement(0);
    startTimeRef.current = null;
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
    }
  }, []);

  // Animation loop
  const animate = useCallback((timestamp: number) => {
    if (!startTimeRef.current) startTimeRef.current = timestamp;
    
    const deltaTime = (timestamp - startTimeRef.current) / 1000; // seconds
    
    // x = 1/2 * a * t^2
    const currentDist = 0.5 * ACCELERATION * deltaTime * deltaTime;
    
    if (currentDist <= MAX_DISTANCE) {
      setTime(deltaTime);
      setDisplacement(currentDist);
      requestRef.current = requestAnimationFrame(animate);
    } else {
      setDisplacement(MAX_DISTANCE);
      setIsPlaying(false);
    }
  }, [ACCELERATION]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    } else {
      if (displacement >= MAX_DISTANCE) handleReset();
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

  // Visual positions
  const cartX = 50 + displacement * PIXELS_PER_METER;
  const pulleyX = 50 + MAX_DISTANCE * PIXELS_PER_METER + 50;
  const weightY = 150 + displacement * PIXELS_PER_METER; // Weight moves down as cart moves right

  return (
    <SimulationContainer
      title="方案 A：经典小车实验"
      description="还原实验室场景，通过改变拉力和质量探究加速度的变化"
      isPlaying={isPlaying}
      onTogglePlay={handleTogglePlay}
      onReset={handleReset}
      controls={
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>小车质量 M (kg)</Label>
              <span className="font-mono text-sm text-muted-foreground">{(massCart + massWeights).toFixed(1)} kg</span>
            </div>
            <Slider
              value={[massWeights]}
              min={0}
              max={1.0}
              step={0.1}
              onValueChange={(v) => {
                setMassWeights(v[0]);
                handleReset();
              }}
            />
            <p className="text-xs text-muted-foreground">基础质量 0.5kg + 砝码 {massWeights.toFixed(1)}kg</p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>拉力 F (N)</Label>
              <span className="font-mono text-sm text-muted-foreground">{force.toFixed(1)} N</span>
            </div>
            <Slider
              value={[force]}
              min={0.5}
              max={5.0}
              step={0.1}
              onValueChange={(v) => {
                setForce(v[0]);
                handleReset();
              }}
              className="[&>.relative>.absolute]:bg-rose-500"
            />
          </div>

          <div className="bg-slate-100 p-3 rounded text-sm space-y-1">
            <div className="flex justify-between">
              <span>理论加速度 a:</span>
              <span className="font-mono font-bold text-primary">{ACCELERATION.toFixed(2)} m/s²</span>
            </div>
            <div className="text-xs text-muted-foreground">a = F / M</div>
          </div>
        </div>
      }
    >
      <div className="w-full h-full min-h-[400px] bg-slate-50 rounded-lg border border-slate-200 relative overflow-hidden flex items-center justify-center">
        <svg viewBox="0 0 900 400" className="w-full h-full">
          {/* Table */}
          <rect x="20" y="200" width="860" height="10" fill="#94a3b8" />
          <rect x="40" y="210" width="20" height="100" fill="#94a3b8" />
          <rect x="840" y="210" width="20" height="100" fill="#94a3b8" />

          {/* Pulley */}
          <circle cx={pulleyX} cy="200" r="15" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />

          {/* String */}
          <line x1={cartX + 60} y1="170" x2={pulleyX} y2="185" stroke="#475569" strokeWidth="2" />
          <line x1={pulleyX + 15} y1="200" x2={pulleyX + 15} y2={Math.min(350, weightY)} stroke="#475569" strokeWidth="2" />

          {/* Hanging Weight */}
          <g transform={`translate(${pulleyX + 5}, ${Math.min(350, weightY)})`}>
            <rect x="0" y="0" width="20" height="20" rx="2" fill="#e11d48" />
            <text x="10" y="15" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">F</text>
          </g>

          {/* Cart */}
          <g transform={`translate(${cartX}, 140)`}>
            {/* Body */}
            <rect x="0" y="0" width="100" height="40" rx="4" fill="#3b82f6" stroke="#2563eb" strokeWidth="2" />
            {/* Wheels */}
            <circle cx="20" cy="45" r="10" fill="#1e293b" />
            <circle cx="80" cy="45" r="10" fill="#1e293b" />
            {/* Weights on cart */}
            {massWeights > 0 && (
              <rect x="25" y="-10" width="50" height="10" fill="#fbbf24" stroke="#d97706" />
            )}
            {massWeights > 0.5 && (
              <rect x="25" y="-20" width="50" height="10" fill="#fbbf24" stroke="#d97706" />
            )}
            <text x="50" y="25" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">M</text>
          </g>

          {/* Ruler */}
          <g transform="translate(50, 220)">
            {Array.from({ length: 8 }).map((_, i) => (
              <g key={i} transform={`translate(${i * 100}, 0)`}>
                <line x1="0" y1="0" x2="0" y2="10" stroke="#64748b" />
                <text x="0" y="25" textAnchor="middle" fontSize="10" fill="#64748b">{i * 0.5}m</text>
              </g>
            ))}
          </g>
        </svg>
      </div>
    </SimulationContainer>
  );
}
