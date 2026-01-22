import React, { useState } from "react";
import SimulationContainer from "./SimulationContainer";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";

export default function ForceSynthesisSimulation() {
  // State
  const [f1, setF1] = useState(50); // Newtons
  const [f2, setF2] = useState(50); // Newtons
  const [angle, setAngle] = useState(60); // Degrees

  // Physics constants
  const VIEWBOX_WIDTH = 600;
  const VIEWBOX_HEIGHT = 400;
  const CENTER_X = VIEWBOX_WIDTH / 2;
  const CENTER_Y = VIEWBOX_HEIGHT / 2 + 50;
  const SCALE = 2; // Pixels per Newton

  // Calculate resultant force
  const fResultant = Math.sqrt(f1 * f1 + f2 * f2 + 2 * f1 * f2 * Math.cos(angle * Math.PI / 180));

  // Calculate vector end points
  // F1 is always horizontal to the right
  const f1EndX = CENTER_X + f1 * SCALE;
  const f1EndY = CENTER_Y;
  
  // F2 is at angle
  const f2EndX = CENTER_X + f2 * SCALE * Math.cos(angle * Math.PI / 180);
  const f2EndY = CENTER_Y - f2 * SCALE * Math.sin(angle * Math.PI / 180);
  
  // Resultant force (Parallelogram rule)
  const frEndX = f1EndX + (f2EndX - CENTER_X);
  const frEndY = f1EndY + (f2EndY - CENTER_Y);

  // Helper for arc path
  const arcRadius = 40;
  const startAngle = 0;
  const endAngle = -angle * Math.PI / 180;
  const largeArcFlag = Math.abs(endAngle - startAngle) <= Math.PI ? "0" : "1";
  const sweepFlag = "0"; // Counter-clockwise
  const arcEndX = CENTER_X + arcRadius * Math.cos(endAngle);
  const arcEndY = CENTER_Y + arcRadius * Math.sin(endAngle);
  const arcPath = `M ${CENTER_X + arcRadius} ${CENTER_Y} A ${arcRadius} ${arcRadius} 0 ${largeArcFlag} ${sweepFlag} ${arcEndX} ${arcEndY}`;

  return (
    <SimulationContainer
      title="力的合成 (平行四边形定则)"
      description="探究两个共点力的合成规律"
      controls={
        <>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label className="text-primary">力 F1 (N)</Label>
                <span className="text-sm font-mono text-muted-foreground">{f1}N</span>
              </div>
              <Slider
                value={[f1]}
                min={10}
                max={100}
                step={1}
                onValueChange={(v) => setF1(v[0])}
                className="[&>.relative>.absolute]:bg-primary"
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label className="text-violet-600">力 F2 (N)</Label>
                <span className="text-sm font-mono text-muted-foreground">{f2}N</span>
              </div>
              <Slider
                value={[f2]}
                min={10}
                max={100}
                step={1}
                onValueChange={(v) => setF2(v[0])}
                className="[&>.relative>.absolute]:bg-violet-600"
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>夹角 θ (°)</Label>
                <span className="text-sm font-mono text-muted-foreground">{angle}°</span>
              </div>
              <Slider
                value={[angle]}
                min={0}
                max={180}
                step={1}
                onValueChange={(v) => setAngle(v[0])}
              />
            </div>
          </div>
        </>
      }
      charts={
        <div className="space-y-4 text-sm">
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">合力大小</span>
            <span className="font-mono text-rose-600 text-lg font-bold">{fResultant.toFixed(2)} N</span>
          </div>
          <div className="text-xs text-muted-foreground leading-relaxed">
            <p>合力公式：</p>
            <p className="font-mono mt-1">F = √(F₁² + F₂² + 2F₁F₂cosθ)</p>
          </div>
          <div className="bg-slate-100 p-3 rounded-md text-xs border border-slate-200">
            <p className="mb-1 text-primary font-bold">规律总结：</p>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground">
              <li>当夹角为 0° 时，合力最大 (F₁ + F₂)</li>
              <li>当夹角为 180° 时，合力最小 |F₁ - F₂|</li>
              <li>夹角越大，合力越小</li>
            </ul>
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
          <defs>
            <marker id="arrow-f1" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#0284c7" />
            </marker>
            <marker id="arrow-f2" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#7c3aed" />
            </marker>
            <marker id="arrow-fr" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#e11d48" />
            </marker>
          </defs>

          {/* Coordinate System */}
          <line x1={CENTER_X - 250} y1={CENTER_Y} x2={CENTER_X + 250} y2={CENTER_Y} stroke="#cbd5e1" strokeWidth="1" />
          <line x1={CENTER_X} y1={CENTER_Y - 250} x2={CENTER_X} y2={CENTER_Y + 50} stroke="#cbd5e1" strokeWidth="1" />

          {/* Parallelogram Lines */}
          <line x1={f1EndX} y1={f1EndY} x2={frEndX} y2={frEndY} stroke="#94a3b8" strokeWidth="1" strokeDasharray="5,5" />
          <line x1={f2EndX} y1={f2EndY} x2={frEndX} y2={frEndY} stroke="#94a3b8" strokeWidth="1" strokeDasharray="5,5" />

          {/* Angle Arc */}
          {angle > 0 && (
            <>
              <path d={arcPath} fill="none" stroke="#64748b" strokeWidth="1" />
              <text x={CENTER_X + 45} y={CENTER_Y - 10} fill="#475569" fontSize="12">{angle}°</text>
            </>
          )}

          {/* Vectors */}
          {/* F1 */}
          <line 
            x1={CENTER_X} y1={CENTER_Y} 
            x2={f1EndX} y2={f1EndY} 
            stroke="#0284c7" 
            strokeWidth="3" 
            markerEnd="url(#arrow-f1)" 
          />
          <text x={f1EndX + 10} y={f1EndY + 20} fill="#0284c7" fontWeight="bold">F1</text>

          {/* F2 */}
          <line 
            x1={CENTER_X} y1={CENTER_Y} 
            x2={f2EndX} y2={f2EndY} 
            stroke="#7c3aed" 
            strokeWidth="3" 
            markerEnd="url(#arrow-f2)" 
          />
          <text x={f2EndX} y={f2EndY - 10} fill="#7c3aed" fontWeight="bold">F2</text>

          {/* Resultant */}
          <line 
            x1={CENTER_X} y1={CENTER_Y} 
            x2={frEndX} y2={frEndY} 
            stroke="#e11d48" 
            strokeWidth="3" 
            markerEnd="url(#arrow-fr)" 
          />
          <text x={frEndX + 10} y={frEndY} fill="#e11d48" fontWeight="bold">F合</text>

        </svg>
      </div>
    </SimulationContainer>
  );
}
