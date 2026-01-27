import React from "react";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen, FlaskConical, Gamepad2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Simulations
import FreeFallSimulation from "@/components/simulation/FreeFallSimulation";
import ForceSynthesisSimulation from "@/components/simulation/ForceSynthesisSimulation";
import NewtonSecondLawLab from "@/components/simulation/NewtonSecondLawLab";
import NewtonSecondLawRocket from "@/components/simulation/NewtonSecondLawRocket";
import ProjectileMotionCompare from "@/components/simulation/ProjectileMotionCompare";
import ProjectileMotionGame from "@/components/simulation/ProjectileMotionGame";
import CircularMotionSimulation from "@/components/simulation/CircularMotionSimulation";
import CircularMotionGame from "@/components/simulation/CircularMotionGame";

export default function ConceptDetail() {
  const [match, params] = useRoute("/concept/:id");
  
  if (!match) return <div>Concept not found</div>;

  const conceptId = params.id;

  // Mock data - in a real app this would come from a data store
  const conceptData: Record<string, any> = {
    "free-fall": {
      title: "自由落体运动",
      description: "物体只在重力作用下从静止开始下落的运动，叫做自由落体运动。",
      content: (
        <div className="space-y-6 text-muted-foreground">
          <p>
            自由落体运动是初速度为零的匀加速直线运动。在地球表面附近，一切物体在没有空气阻力（或空气阻力可以忽略）的情况下，只受重力作用，从静止开始下落的运动，都是自由落体运动。
          </p>
          <div className="glass p-6 rounded-xl border-l-4 border-primary">
            <h3 className="text-lg font-bold text-foreground mb-2">核心公式</h3>
            <ul className="space-y-2 font-mono text-sm">
              <li>速度公式：<span className="text-blue-600">v = gt</span></li>
              <li>位移公式：<span className="text-purple-600">h = ½gt²</span></li>
              <li>速度位移关系：<span className="text-blue-600">v² = 2gh</span></li>
            </ul>
          </div>
          <p>
            其中 <span className="font-mono text-foreground">g</span> 是重力加速度，在地球表面附近约为 <span className="font-mono text-foreground">9.8 m/s²</span>。
            不同星球上的重力加速度不同，这取决于星球的质量和半径。
          </p>
        </div>
      ),
      simulation: <FreeFallSimulation />
    },
    "force-synthesis": {
      title: "力的合成与分解",
      description: "求几个力的合力叫力的合成；求一个力的分力叫力的分解。",
      content: (
        <div className="space-y-6 text-muted-foreground">
          <p>
            力的合成遵循平行四边形定则：以表示这两个力的线段为邻边作平行四边形，这两个邻边之间的对角线就代表合力的大小和方向。
          </p>
          <div className="glass p-6 rounded-xl border-l-4 border-primary">
            <h3 className="text-lg font-bold text-foreground mb-2">平行四边形定则</h3>
            <p className="mb-4">
              如果用表示两个共点力 <span className="font-mono text-blue-600">F₁</span> 和 <span className="font-mono text-purple-600">F₂</span> 的线段为邻边作平行四边形，那么合力 <span className="font-mono text-rose-500">F</span> 的大小和方向就可以用这两个邻边之间的对角线表示。
            </p>
            <h3 className="text-lg font-bold text-foreground mb-2">合力范围</h3>
            <p className="font-mono text-sm">
              |F₁ - F₂| ≤ F ≤ F₁ + F₂
            </p>
          </div>
          <p>
            力的合成与分解是矢量运算的一种形式。不仅力，位移、速度、加速度等矢量的合成与分解也都遵循平行四边形定则。
          </p>
        </div>
      ),
      simulation: <ForceSynthesisSimulation />
    },
    "newton-second-law": {
      title: "牛顿第二定律",
      description: "物体加速度的大小跟它受到的作用力成正比，跟它的质量成反比，加速度的方向跟作用力的方向相同。",
      content: (
        <div className="space-y-6 text-muted-foreground">
          <p>
            牛顿第二定律揭示了加速度与力和质量的定量关系，是动力学的核心定律。
          </p>
          <div className="glass p-6 rounded-xl border-l-4 border-primary">
            <h3 className="text-lg font-bold text-foreground mb-2">数学表达式</h3>
            <p className="font-mono text-2xl text-center py-4 text-foreground">F = ma</p>
            <ul className="space-y-2 text-sm">
              <li><span className="font-bold">F</span>: 物体所受的合外力 (N)</li>
              <li><span className="font-bold">m</span>: 物体的质量 (kg)</li>
              <li><span className="font-bold">a</span>: 物体的加速度 (m/s²)</li>
            </ul>
          </div>
        </div>
      ),
      variants: [
        {
          id: "lab",
          name: "方案 A：经典小车实验",
          icon: <FlaskConical className="w-4 h-4 mr-2" />,
          component: <NewtonSecondLawLab />
        },
        {
          id: "rocket",
          name: "方案 B：太空火箭",
          icon: <Gamepad2 className="w-4 h-4 mr-2" />,
          component: <NewtonSecondLawRocket />
        }
      ]
    },
    "projectile-motion": {
      title: "平抛运动",
      description: "将物体以一定的初速度沿水平方向抛出，不考虑空气阻力，物体只在重力作用下所做的运动。",
      content: (
        <div className="space-y-6 text-muted-foreground">
          <p>
            平抛运动可以分解为水平方向的匀速直线运动和竖直方向的自由落体运动。
          </p>
          <div className="glass p-6 rounded-xl border-l-4 border-primary">
            <h3 className="text-lg font-bold text-foreground mb-2">运动规律</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="font-bold text-sm mb-1">水平方向</h4>
                <ul className="space-y-1 font-mono text-sm">
                  <li>vx = v₀</li>
                  <li>x = v₀t</li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-sm mb-1">竖直方向</h4>
                <ul className="space-y-1 font-mono text-sm">
                  <li>vy = gt</li>
                  <li>y = ½gt²</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      ),
      variants: [
        {
          id: "compare",
          name: "方案 A：平抛 vs 自由落体",
          icon: <FlaskConical className="w-4 h-4 mr-2" />,
          component: <ProjectileMotionCompare />
        },
        {
          id: "game",
          name: "方案 B：大炮打靶挑战",
          icon: <Gamepad2 className="w-4 h-4 mr-2" />,
          component: <ProjectileMotionGame />
        }
      ]
    },
    "circular-motion": {
      title: "圆周运动",
      description: "物体在圆周路径上的运动，具有向心加速度和向心力的特点。",
      content: (
        <div className="space-y-6 text-muted-foreground">
          <p>
            圆周运动是一种常见的曲线运动。物体沿圆周运动时，虽然速度大小可能不变，但速度方向不断改变，因此物体具有向心加速度。
          </p>
          <div className="glass p-6 rounded-xl border-l-4 border-primary">
            <h3 className="text-lg font-bold text-foreground mb-2">基本公式</h3>
            <div className="space-y-3">
              <div>
                <h4 className="font-bold text-sm mb-1">角速度与线速度关系</h4>
                <p className="font-mono text-sm">v = ωr</p>
              </div>
              <div>
                <h4 className="font-bold text-sm mb-1">向心加速度</h4>
                <p className="font-mono text-sm">a = v²/r = ω²r</p>
              </div>
              <div>
                <h4 className="font-bold text-sm mb-1">向心力</h4>
                <p className="font-mono text-sm">F = ma = mv²/r = mω²r</p>
              </div>
              <div>
                <h4 className="font-bold text-sm mb-1">周期与频率</h4>
                <p className="font-mono text-sm">T = 2π/ω，f = 1/T</p>
              </div>
            </div>
          </div>
          <p>
            其中 <span className="font-mono text-foreground">v</span> 是线速度，<span className="font-mono text-foreground">ω</span> 是角速度，<span className="font-mono text-foreground">r</span> 是圆周半径，<span className="font-mono text-foreground">m</span> 是物体质量。
          </p>
        </div>
      ),
      variants: [
        {
          id: "simulation",
          name: "方案 A：圆周运动模拟",
          icon: <FlaskConical className="w-4 h-4 mr-2" />,
          component: <CircularMotionSimulation />
        },
        {
          id: "game",
          name: "方案 B：向心力挑战",
          icon: <Gamepad2 className="w-4 h-4 mr-2" />,
          component: <CircularMotionGame />
        }
      ]
    }
  };

  const data = conceptData[conceptId as keyof typeof conceptData];

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <h1 className="text-2xl font-bold">该概念内容正在建设中</h1>
        <p className="text-muted-foreground">目前已开放：自由落体、力的合成、牛顿第二定律、平抛运动</p>
        <Link href="/curriculum/grade-1/semester-1">
          <Button>返回课程目录</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/curriculum/grade-1/semester-1">
          <Button variant="ghost" className="gap-2 pl-0 hover:bg-transparent hover:text-primary">
            <ArrowLeft className="h-4 w-4" />
            返回课程
          </Button>
        </Link>
      </div>
      
      <div className="space-y-4">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight font-display text-glow">
          {data.title}
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl">
          {data.description}
        </p>
      </div>

      {/* Simulation Section */}
      <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
        {data.variants ? (
          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg mb-6">
              <h3 className="font-bold text-blue-800 mb-2 flex items-center">
                <BookOpen className="w-4 h-4 mr-2" />
                请选择您喜欢的交互方案
              </h3>
              <p className="text-sm text-blue-600">
                为了满足不同的教学需求，我们为您提供了多种交互实现。您可以点击下方标签切换体验，并告诉我们您更倾向于哪一种。
              </p>
            </div>
            
            <Tabs defaultValue={data.variants[0].id} className="w-full">
              <TabsList className="grid w-full grid-cols-2 lg:w-[400px] mb-6">
                {data.variants.map((variant: any) => (
                  <TabsTrigger key={variant.id} value={variant.id} className="flex items-center">
                    {variant.icon}
                    {variant.name}
                  </TabsTrigger>
                ))}
              </TabsList>
              {data.variants.map((variant: any) => (
                <TabsContent key={variant.id} value={variant.id} className="mt-0">
                  {variant.component}
                </TabsContent>
              ))}
            </Tabs>
          </div>
        ) : (
          data.simulation
        )}
      </div>

      {/* Theory Section */}
      <div className="grid gap-8 lg:grid-cols-3 pt-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-2xl font-bold font-display flex items-center gap-2">
            <span className="w-8 h-1 bg-primary rounded-full" />
            理论解析
          </h2>
          {data.content}
        </div>
        
        <div className="space-y-6">
          <div className="glass p-6 rounded-xl">
            <h3 className="text-lg font-bold mb-4">相关概念</h3>
            <div className="flex flex-wrap gap-2">
              {["矢量", "标量", "共点力", "三角形定则"].map(tag => (
                <span key={tag} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm hover:border-primary/50 cursor-pointer transition-colors">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
