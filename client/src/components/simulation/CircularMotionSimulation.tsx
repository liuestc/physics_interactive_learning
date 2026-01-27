import React, { useState, useEffect, useRef, useCallback } from "react";
import SimulationContainer from "./SimulationContainer";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function CircularMotionSimulation() {
  // State
  const [speed, setSpeed] = useState(5); // m/s
  const [radius, setRadius] = useState(50); // meters
  const [mass, setMass] = useState(1); // kg
  const [showVectors, setShowVectors] = useState(true);
  const [showTrajectory, setShowTrajectory] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [angle, setAngle] = useState(0); // radians
  
  const requestRef = useRef<number>(0);
  const startTimeRef = useRef<number | null>(null);
  const trajectoryRef = useRef<Array<{x: number, y: number}>>([]);

  // Physics constants
  const VIEWBOX_HEIGHT = 500;
  const VIEWBOX_WIDTH = 800;
  const CENTER_X = VIEWBOX_WIDTH / 2;
  const CENTER_Y = VIEWBOX_HEIGHT / 2;
  const PIXELS_PER_METER = 2;
  const BALL_RADIUS = 12;

  // Reset simulation
  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setAngle(0);
    trajectoryRef.current = [];
    startTimeRef.current = null;
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
    }
  }, []);

  // Toggle play/pause
  const handleTogglePlay = () => {
    setIsPlaying(!isPlaying);
    if (!isPlaying) {
      startTimeRef.current = performance.now();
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
    
    // Calculate angular velocity: ω = v / r
    const angularVelocity = speed / radius;
    
    // Calculate current angle: θ = ωt
    const currentAngle = angularVelocity * deltaTime;
    
    setAngle(currentAngle);
    
    // Add to trajectory
    const x = CENTER_X + radius * PIXELS_PER_METER * Math.cos(currentAngle);
    const y = CENTER_Y + radius * PIXELS_PER_METER * Math.sin(currentAngle);
    trajectoryRef.current.push({ x, y });
    
    // Keep trajectory manageable (max 500 points)
    if (trajectoryRef.current.length > 500) {
      trajectoryRef.current.shift();
    }
    
    requestRef.current = requestAnimationFrame(animate);
  }, [speed, radius]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  // Calculate physics quantities
  const angularVelocity = speed / radius; // rad/s
  const period = 2 * Math.PI / angularVelocity; // seconds
  const frequency = 1 / period; // Hz
  const centripetal_acceleration = (speed * speed) / radius; // m/s²
  const centripetal_force = mass * centripetal_acceleration; // N

  // Calculate ball position
  const ballX = CENTER_X + radius * PIXELS_PER_METER * Math.cos(angle);
  const ballY = CENTER_Y + radius * PIXELS_PER_METER * Math.sin(angle);

  // Calculate velocity vector (tangent to circle)
  const velocityVectorLength = speed * 8; // Scale for visibility
  const velocityX = -Math.sin(angle) * velocityVectorLength;
  const velocityY = Math.cos(angle) * velocityVectorLength;

  // Calculate centripetal force vector (pointing to center)
  const forceVectorLength = Math.min(centripetal_force * 15, 100); // Scale for visibility
  const forceX = -Math.cos(angle) * forceVectorLength;
  const forceY = -Math.sin(angle) * forceVectorLength;

  return (
    <SimulationContainer
      title="圆周运动"
      description="探究物体在圆形轨道上的运动规律与向心力"
      isPlaying={isPlaying}
      onTogglePlay={handleTogglePlay}
      onReset={handleReset}
      controls={
        <>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>线速度 (m/s)</Label>
                <span className="text-sm font-mono text-muted-foreground">{speed.toFixed(1)} m/s</span>
              </div>
              <Slider
                value={[speed]}
                min={1}
                max={15}
                step={0.5}
                onValueChange={(v) => {
                  setSpeed(v[0]);
                  handleReset();
                }}
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>圆周半径 (m)</Label>
                <span className="text-sm font-mono text-muted-foreground">{radius.toFixed(1)} m</span>
              </div>
              <Slider
                value={[radius]}
                min={20}
                max={100}
                step={1}
                onValueChange={(v) => {
                  setRadius(v[0]);
                  handleReset();
                }}
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>物体质量 (kg)</Label>
                <span className="text-sm font-mono text-muted-foreground">{mass.toFixed(1)} kg</span>
              </div>
              <Slider
                value={[mass]}
                min={0.5}
                max={5}
                step={0.5}
                onValueChange={(v) => {
                  setMass(v[0]);
                  handleReset();
                }}
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <Label htmlFor="vectors">显示速度和向心力矢量</Label>
              <Switch
                id="vectors"
                checked={showVectors}
                onCheckedChange={setShowVectors}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="trajectory">显示运动轨迹</Label>
              <Switch
                id="trajectory"
                checked={showTrajectory}
                onCheckedChange={setShowTrajectory}
              />
            </div>
          </div>
        </>
      }
      charts={
        <div className="space-y-2 text-sm">
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">角速度</span>
            <span className="font-mono text-primary">{angularVelocity.toFixed(2)} rad/s</span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">周期</span>
            <span className="font-mono text-primary">{period.toFixed(2)} s</span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">频率</span>
            <span className="font-mono text-primary">{frequency.toFixed(2)} Hz</span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">向心加速度</span>
            <span className="font-mono text-rose-500">{centripetal_acceleration.toFixed(2)} m/s²</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">向心力</span>
            <span className="font-mono text-rose-500">{centripetal_force.toFixed(2)} N</span>
          </div>
        </div>
      }
    >
      <div className="w-full h-full min-h-[500px] bg-slate-50 rounded-lg border border-slate-200 relative overflow-hidden">
        <svg 
          viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`} 
          className="w-full h-full absolute inset-0"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Trajectory */}
          {showTrajectory && trajectoryRef.current.length > 1 && (
            <polyline
              points={trajectoryRef.current.map(p => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke="#cbd5e1"
              strokeWidth="1"
              opacity="0.6"
            />
          )}

          {/* Circular Track */}
          <circle
            cx={CENTER_X}
            cy={CENTER_Y}
            r={radius * PIXELS_PER_METER}
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="2"
            strokeDasharray="5,5"
          />

          {/* Center Point */}
          <circle
            cx={CENTER_X}
            cy={CENTER_Y}
            r="4"
            fill="#64748b"
          />

          {/* Radius Line */}
          <line
            x1={CENTER_X}
            y1={CENTER_Y}
            x2={ballX}
            y2={ballY}
            stroke="#94a3b8"
            strokeWidth="1"
            strokeDasharray="3,3"
          />

          {/* Ball */}
          <circle
            cx={ballX}
            cy={ballY}
            r={BALL_RADIUS}
            fill="#3b82f6"
            stroke="#1e40af"
            strokeWidth="2"
          />

          {/* Velocity Vector */}
          {showVectors && (
            <g>
              <line
                x1={ballX}
                y1={ballY}
                x2={ballX + velocityX}
                y2={ballY + velocityY}
                stroke="#10b981"
                strokeWidth="2.5"
                markerEnd="url(#arrowhead-velocity)"
              />
              <text
                x={ballX + velocityX / 2 + 10}
                y={ballY + velocityY / 2 - 5}
                fill="#10b981"
                fontSize="12"
                fontWeight="bold"
                fontFamily="monospace"
              >
                v
              </text>
            </g>
          )}

          {/* Centripetal Force Vector */}
          {showVectors && (
            <g>
              <line
                x1={ballX}
                y1={ballY}
                x2={ballX + forceX}
                y2={ballY + forceY}
                stroke="#ef4444"
                strokeWidth="2.5"
                markerEnd="url(#arrowhead-force)"
              />
              <text
                x={ballX + forceX / 2 - 15}
                y={ballY + forceY / 2 - 5}
                fill="#ef4444"
                fontSize="12"
                fontWeight="bold"
                fontFamily="monospace"
              >
                F
              </text>
            </g>
          )}

          {/* Arrow Markers */}
          <defs>
            <marker
              id="arrowhead-velocity"
              markerWidth="10"
              markerHeight="7"
              refX="9"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 10 3.5, 0 7" fill="#10b981" />
            </marker>
            <marker
              id="arrowhead-force"
              markerWidth="10"
              markerHeight="7"
              refX="9"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 10 3.5, 0 7" fill="#ef4444" />
            </marker>
          </defs>
        </svg>

        {/* Info Overlay */}
        <div className="absolute top-4 right-4 bg-white/80 backdrop-blur-sm p-3 rounded-md border border-slate-200 shadow-sm">
          <div className="font-mono text-sm text-slate-700">
            θ = {(angle * 180 / Math.PI).toFixed(1)}°
          </div>
          <div className="font-mono text-sm text-slate-700">
            v = {speed.toFixed(1)} m/s
          </div>
          <div className="font-mono text-sm text-slate-700">
            a = {centripetal_acceleration.toFixed(2)} m/s²
          </div>
        </div>
      </div>
    </SimulationContainer>
  );
}
