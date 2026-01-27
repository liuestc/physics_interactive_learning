import React, { useState, useEffect, useRef, useCallback } from "react";
import SimulationContainer from "./SimulationContainer";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";

export default function CircularMotionGame() {
  // Game state
  const [gameStarted, setGameStarted] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [targetSpeed, setTargetSpeed] = useState(8);
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [speedError, setSpeedError] = useState(0);
  const [radius] = useState(50);
  const [mass] = useState(1);
  const [targetForce, setTargetForce] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [angle, setAngle] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [score, setScore] = useState(0);

  const requestRef = useRef<number>(0);
  const startTimeRef = useRef<number | null>(null);

  // Physics constants
  const VIEWBOX_HEIGHT = 500;
  const VIEWBOX_WIDTH = 800;
  const CENTER_X = VIEWBOX_WIDTH / 2;
  const CENTER_Y = VIEWBOX_HEIGHT / 2;
  const PIXELS_PER_METER = 2;
  const BALL_RADIUS = 12;

  // Initialize game
  const handleStartGame = useCallback(() => {
    setGameStarted(true);
    setGameWon(false);
    setAngle(0);
    setCurrentSpeed(0);
    setSpeedError(0);
    setFeedback("");
    setScore(0);
    const calculatedForce = mass * (targetSpeed * targetSpeed) / radius;
    setTargetForce(calculatedForce);
  }, [targetSpeed, radius, mass]);

  // Reset game
  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setAngle(0);
    setCurrentSpeed(0);
    setGameWon(false);
    startTimeRef.current = null;
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
    }
  }, []);

  // Toggle play/pause
  const handleTogglePlay = () => {
    if (!gameStarted) return;
    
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
    
    const deltaTime = (timestamp - startTimeRef.current) / 1000;
    const angularVelocity = currentSpeed / radius;
    const currentAngle = angularVelocity * deltaTime;
    
    setAngle(currentAngle);
    
    // Calculate error
    const error = Math.abs(currentSpeed - targetSpeed);
    setSpeedError(error);
    
    // Check win condition (within 0.5 m/s tolerance)
    if (error < 0.5 && currentSpeed > 0) {
      setGameWon(true);
      setIsPlaying(false);
      const newScore = Math.max(0, 100 - Math.floor(error * 10));
      setScore(newScore);
      setFeedback(`🎉 成功！得分：${newScore} 分`);
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    } else {
      requestRef.current = requestAnimationFrame(animate);
    }
  }, [currentSpeed, targetSpeed, radius]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  // Calculate ball position
  const ballX = CENTER_X + radius * PIXELS_PER_METER * Math.cos(angle);
  const ballY = CENTER_Y + radius * PIXELS_PER_METER * Math.sin(angle);

  // Calculate centripetal force vector
  const centripetal_acceleration = (currentSpeed * currentSpeed) / radius;
  const centripetal_force = mass * centripetal_acceleration;
  const forceVectorLength = Math.min(centripetal_force * 15, 100);
  const forceX = -Math.cos(angle) * forceVectorLength;
  const forceY = -Math.sin(angle) * forceVectorLength;

  if (!gameStarted) {
    return (
      <SimulationContainer
        title="圆周运动挑战"
        description="调整物体的线速度，使其产生指定的向心力"
        isPlaying={false}
        onTogglePlay={() => {}}
        onReset={() => {}}
        controls={
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>目标线速度 (m/s)</Label>
                <span className="text-sm font-mono text-muted-foreground">{targetSpeed.toFixed(1)} m/s</span>
              </div>
              <Slider
                value={[targetSpeed]}
                min={2}
                max={15}
                step={0.5}
                onValueChange={(v) => setTargetSpeed(v[0])}
              />
            </div>
            <div className="pt-4">
              <Button onClick={handleStartGame} className="w-full">
                开始挑战
              </Button>
            </div>
          </div>
        }
        charts={
          <div className="space-y-2 text-sm">
            <div className="flex justify-between border-b border-border pb-2">
              <span className="text-muted-foreground">目标线速度</span>
              <span className="font-mono text-primary">{targetSpeed.toFixed(1)} m/s</span>
            </div>
            <div className="flex justify-between border-b border-border pb-2">
              <span className="text-muted-foreground">目标向心力</span>
              <span className="font-mono text-rose-500">{(mass * (targetSpeed * targetSpeed) / radius).toFixed(2)} N</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">圆周半径</span>
              <span className="font-mono text-foreground">{radius} m</span>
            </div>
          </div>
        }
      >
        <div className="w-full h-full min-h-[500px] bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl mb-4">🎮</div>
            <h3 className="text-2xl font-bold mb-2">准备好了吗？</h3>
            <p className="text-muted-foreground mb-4">
              点击"开始挑战"按钮开始游戏
            </p>
          </div>
        </div>
      </SimulationContainer>
    );
  }

  return (
    <SimulationContainer
      title="圆周运动挑战"
      description="调整物体的线速度，使其产生指定的向心力"
      isPlaying={isPlaying}
      onTogglePlay={handleTogglePlay}
      onReset={handleReset}
      controls={
        <>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>当前线速度 (m/s)</Label>
                <span className="text-sm font-mono text-muted-foreground">{currentSpeed.toFixed(1)} m/s</span>
              </div>
              <Slider
                value={[currentSpeed]}
                min={0}
                max={15}
                step={0.1}
                onValueChange={(v) => {
                  setCurrentSpeed(v[0]);
                  setGameWon(false);
                  setFeedback("");
                }}
              />
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="text-sm font-semibold text-blue-900 mb-1">
                🎯 目标线速度：{targetSpeed.toFixed(1)} m/s
              </div>
              <div className="text-xs text-blue-700">
                误差：{speedError.toFixed(2)} m/s
              </div>
            </div>

            {feedback && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <div className="text-sm font-semibold text-green-900">
                  {feedback}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Button 
                onClick={handleTogglePlay} 
                className="flex-1"
                disabled={gameWon}
              >
                {isPlaying ? "暂停" : "运行"}
              </Button>
              <Button 
                onClick={() => {
                  handleReset();
                  handleStartGame();
                }}
                variant="outline"
                className="flex-1"
              >
                重新开始
              </Button>
            </div>
          </div>
        </>
      }
      charts={
        <div className="space-y-2 text-sm">
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">目标线速度</span>
            <span className="font-mono text-primary">{targetSpeed.toFixed(1)} m/s</span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">当前线速度</span>
            <span className="font-mono text-primary">{currentSpeed.toFixed(1)} m/s</span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">向心加速度</span>
            <span className="font-mono text-rose-500">{((currentSpeed * currentSpeed) / radius).toFixed(2)} m/s²</span>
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
          {/* Circular Track */}
          <circle
            cx={CENTER_X}
            cy={CENTER_Y}
            r={radius * PIXELS_PER_METER}
            fill="none"
            stroke={speedError < 0.5 ? "#10b981" : "#cbd5e1"}
            strokeWidth={speedError < 0.5 ? 3 : 2}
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
            fill={speedError < 0.5 ? "#10b981" : "#3b82f6"}
            stroke={speedError < 0.5 ? "#059669" : "#1e40af"}
            strokeWidth="2"
          />

          {/* Centripetal Force Vector */}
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

          {/* Arrow Markers */}
          <defs>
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
            误差: {speedError.toFixed(2)} m/s
          </div>
          <div className="font-mono text-sm text-slate-700">
            {speedError < 0.5 ? "✓ 完美！" : speedError < 1 ? "接近！" : "继续调整"}
          </div>
        </div>
      </div>
    </SimulationContainer>
  );
}
