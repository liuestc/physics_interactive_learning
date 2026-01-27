import React, { useState, useEffect, useRef, useCallback } from "react";
import SimulationContainer from "./SimulationContainer";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function CircularMotionAdvanced() {
  // State
  const [motionType, setMotionType] = useState<"uniform" | "accelerating">("uniform");
  const [speed, setSpeed] = useState(5);
  const [radius, setRadius] = useState(50);
  const [mass, setMass] = useState(1);
  const [tangentialAccel, setTangentialAccel] = useState(0);
  const [showVectors, setShowVectors] = useState(true);
  const [showTrajectory, setShowTrajectory] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [angle, setAngle] = useState(0);
  const [currentSpeed, setCurrentSpeed] = useState(speed);

  const requestRef = useRef<number>(0);
  const startTimeRef = useRef<number | null>(null);
  const trajectoryRef = useRef<Array<{ x: number; y: number }>>([]);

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
    setCurrentSpeed(speed);
    trajectoryRef.current = [];
    startTimeRef.current = null;
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
    }
  }, [speed]);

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
  const animate = useCallback(
    (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;

      const deltaTime = (timestamp - startTimeRef.current) / 1000;

      // Calculate current speed based on motion type
      let v = speed;
      if (motionType === "accelerating") {
        v = speed + tangentialAccel * deltaTime;
      }
      setCurrentSpeed(v);

      // Calculate angular velocity and angle
      const angularVelocity = v / radius;
      const currentAngle = angularVelocity * deltaTime;

      setAngle(currentAngle);

      // Add to trajectory
      const x = CENTER_X + radius * PIXELS_PER_METER * Math.cos(currentAngle);
      const y = CENTER_Y + radius * PIXELS_PER_METER * Math.sin(currentAngle);
      trajectoryRef.current.push({ x, y });

      if (trajectoryRef.current.length > 500) {
        trajectoryRef.current.shift();
      }

      requestRef.current = requestAnimationFrame(animate);
    },
    [speed, radius, motionType, tangentialAccel]
  );

  // Cleanup
  useEffect(() => {
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  // Calculate physics quantities
  const angularVelocity = currentSpeed / radius;
  const period = 2 * Math.PI / angularVelocity;
  const frequency = 1 / period;
  const centripetal_acceleration = (currentSpeed * currentSpeed) / radius;
  const centripetal_force = mass * centripetal_acceleration;
  const tangential_force = mass * tangentialAccel;
  const total_force = Math.sqrt(centripetal_force ** 2 + tangential_force ** 2);

  // Calculate ball position
  const ballX = CENTER_X + radius * PIXELS_PER_METER * Math.cos(angle);
  const ballY = CENTER_Y + radius * PIXELS_PER_METER * Math.sin(angle);

  // Calculate velocity vector (tangent to circle)
  const velocityVectorLength = currentSpeed * 8;
  const velocityX = -Math.sin(angle) * velocityVectorLength;
  const velocityY = Math.cos(angle) * velocityVectorLength;

  // Calculate centripetal force vector (pointing to center)
  const forceVectorLength = Math.min(centripetal_force * 15, 100);
  const forceX = -Math.cos(angle) * forceVectorLength;
  const forceY = -Math.sin(angle) * forceVectorLength;

  // Calculate tangential force vector (tangent direction)
  const tangentialForceLength = Math.min(Math.abs(tangential_force) * 15, 100);
  const tangentialForceX = tangentialAccel > 0 ? -Math.sin(angle) * tangentialForceLength : Math.sin(angle) * tangentialForceLength;
  const tangentialForceY = tangentialAccel > 0 ? Math.cos(angle) * tangentialForceLength : -Math.cos(angle) * tangentialForceLength;

  return (
    <SimulationContainer
      title="圆周运动（高级）"
      description="探究匀速圆周运动和变速圆周运动的区别"
      isPlaying={isPlaying}
      onTogglePlay={handleTogglePlay}
      onReset={handleReset}
      controls={
        <>
          <Tabs value={motionType} onValueChange={(v) => setMotionType(v as "uniform" | "accelerating")}>
            <TabsList className="grid w-full grid-cols-2 mb-4">
              <TabsTrigger value="uniform">匀速圆周运动</TabsTrigger>
              <TabsTrigger value="accelerating">变速圆周运动</TabsTrigger>
            </TabsList>

            <TabsContent value="uniform" className="space-y-4 mt-4">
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
            </TabsContent>

            <TabsContent value="accelerating" className="space-y-4 mt-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label>初始线速度 (m/s)</Label>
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
                  <Label>切向加速度 (m/s²)</Label>
                  <span className="text-sm font-mono text-muted-foreground">{tangentialAccel.toFixed(1)} m/s²</span>
                </div>
                <Slider
                  value={[tangentialAccel]}
                  min={-5}
                  max={5}
                  step={0.1}
                  onValueChange={(v) => {
                    setTangentialAccel(v[0]);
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
            </TabsContent>
          </Tabs>

          <div className="flex items-center justify-between pt-2">
            <Label htmlFor="vectors">显示力矢量</Label>
            <Switch id="vectors" checked={showVectors} onCheckedChange={setShowVectors} />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="trajectory">显示运动轨迹</Label>
            <Switch id="trajectory" checked={showTrajectory} onCheckedChange={setShowTrajectory} />
          </div>
        </>
      }
      charts={
        <div className="space-y-2 text-sm">
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">当前线速度</span>
            <span className="font-mono text-primary">{currentSpeed.toFixed(2)} m/s</span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">角速度</span>
            <span className="font-mono text-primary">{angularVelocity.toFixed(2)} rad/s</span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">周期</span>
            <span className="font-mono text-primary">{period.toFixed(2)} s</span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">向心加速度</span>
            <span className="font-mono text-rose-500">{centripetal_acceleration.toFixed(2)} m/s²</span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">向心力</span>
            <span className="font-mono text-rose-500">{centripetal_force.toFixed(2)} N</span>
          </div>
          {motionType === "accelerating" && (
            <>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="text-muted-foreground">切向加速度</span>
                <span className="font-mono text-blue-500">{tangentialAccel.toFixed(2)} m/s²</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="text-muted-foreground">切向力</span>
                <span className="font-mono text-blue-500">{tangential_force.toFixed(2)} N</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">合力</span>
                <span className="font-mono text-purple-500">{total_force.toFixed(2)} N</span>
              </div>
            </>
          )}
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
              points={trajectoryRef.current.map((p) => `${p.x},${p.y}`).join(" ")}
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
          <circle cx={CENTER_X} cy={CENTER_Y} r="4" fill="#64748b" />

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
          <circle cx={ballX} cy={ballY} r={BALL_RADIUS} fill="#3b82f6" stroke="#1e40af" strokeWidth="2" />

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
                Fc
              </text>
            </g>
          )}

          {/* Tangential Force Vector (for accelerating motion) */}
          {showVectors && motionType === "accelerating" && tangentialAccel !== 0 && (
            <g>
              <line
                x1={ballX}
                y1={ballY}
                x2={ballX + tangentialForceX}
                y2={ballY + tangentialForceY}
                stroke="#3b82f6"
                strokeWidth="2.5"
                markerEnd="url(#arrowhead-tangential)"
              />
              <text
                x={ballX + tangentialForceX / 2 + 10}
                y={ballY + tangentialForceY / 2 + 5}
                fill="#3b82f6"
                fontSize="12"
                fontWeight="bold"
                fontFamily="monospace"
              >
                Ft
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
            <marker
              id="arrowhead-tangential"
              markerWidth="10"
              markerHeight="7"
              refX="9"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 10 3.5, 0 7" fill="#3b82f6" />
            </marker>
          </defs>
        </svg>

        {/* Info Overlay */}
        <div className="absolute top-4 right-4 bg-white/80 backdrop-blur-sm p-3 rounded-md border border-slate-200 shadow-sm">
          <div className="font-mono text-sm text-slate-700">θ = {((angle * 180) / Math.PI).toFixed(1)}°</div>
          <div className="font-mono text-sm text-slate-700">v = {currentSpeed.toFixed(1)} m/s</div>
          <div className="font-mono text-sm text-slate-700">a = {centripetal_acceleration.toFixed(2)} m/s²</div>
        </div>
      </div>
    </SimulationContainer>
  );
}
