import React from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RefreshCw, Play, Pause } from "lucide-react";

interface SimulationContainerProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  controls: React.ReactNode;
  charts?: React.ReactNode;
  onReset?: () => void;
  onTogglePlay?: () => void;
  isPlaying?: boolean;
  className?: string;
}

export default function SimulationContainer({
  title,
  description,
  children,
  controls,
  charts,
  onReset,
  onTogglePlay,
  isPlaying = false,
  className,
}: SimulationContainerProps) {
  return (
    <div className={cn("grid gap-6 lg:grid-cols-3", className)}>
      {/* Main Simulation Area */}
      <Card className="lg:col-span-2 border-border overflow-hidden flex flex-col shadow-sm">
        <CardHeader className="border-b border-border bg-muted/30 pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl font-display text-primary">{title}</CardTitle>
              {description && (
                <p className="text-sm text-muted-foreground mt-1">{description}</p>
              )}
            </div>
            <div className="flex gap-2">
              {onTogglePlay && (
                <Button
                  variant="outline"
                  size="icon"
                  onClick={onTogglePlay}
                  className="h-8 w-8 hover:bg-primary/10 hover:text-primary hover:border-primary/50"
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </Button>
              )}
              {onReset && (
                <Button
                  variant="outline"
                  size="icon"
                  onClick={onReset}
                  className="h-8 w-8 hover:bg-primary/10 hover:text-primary hover:border-primary/50"
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0 relative min-h-[500px] flex-1 bg-white">
          {children}
        </CardContent>
      </Card>

      {/* Controls and Charts Sidebar */}
      <div className="space-y-6 flex flex-col">
        {/* Controls Panel */}
        <Card className="border-border shadow-sm">
          <CardHeader className="pb-3 border-b border-border bg-muted/30">
            <CardTitle className="text-lg font-medium flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              实验参数
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            {controls}
          </CardContent>
        </Card>

        {/* Charts Panel (Optional) */}
        {charts && (
          <Card className="border-border flex-1 min-h-[200px] shadow-sm">
            <CardHeader className="pb-3 border-b border-border bg-muted/30">
              <CardTitle className="text-lg font-medium flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
                实时数据
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              {charts}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
