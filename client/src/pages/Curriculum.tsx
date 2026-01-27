import React from "react";
import { useRoute, Link } from "wouter";
import { ArrowLeft, ArrowRight, BookOpen, Atom, Activity, Zap, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

// Mock curriculum data
const curriculumData = {
  "grade-1": {
    "semester-1": {
      title: "高一物理必修第一册",
      description: "描述运动的基本概念、匀变速直线运动、相互作用与牛顿运动定律",
      modules: [
        {
          id: "module-1",
          title: "第一章 描述运动的基本概念",
          concepts: [
            { id: "reference-frame", title: "参考系、时间、质点", featured: false, multiVariant: false },
            { id: "position-displacement", title: "位置、位移", featured: false, multiVariant: false },
            { id: "velocity", title: "速度", featured: false, multiVariant: false },
            { id: "acceleration", title: "加速度", featured: false, multiVariant: false }
          ]
        },
        {
          id: "module-2",
          title: "第二章 匀变速直线运动的规律",
          concepts: [
            { id: "uniform-acceleration", title: "匀变速直线运动的研究", featured: false, multiVariant: false },
            { id: "velocity-time", title: "速度与时间的关系", featured: false, multiVariant: false },
            { id: "displacement-time", title: "位移与时间的关系", featured: false, multiVariant: false },
            { id: "free-fall", title: "自由落体运动", featured: true, multiVariant: false }
          ]
        },
        {
          id: "module-3",
          title: "第三章 相互作用",
          concepts: [
            { id: "force-gravity", title: "力、重力", featured: false, multiVariant: false },
            { id: "elastic-force", title: "弹力", featured: false, multiVariant: false },
            { id: "friction", title: "摩擦力", featured: false, multiVariant: false },
            { id: "force-synthesis", title: "力的合成与分解", featured: true, multiVariant: false }
          ]
        },
        {
          id: "module-4",
          title: "第四章 牛顿运动定律",
          concepts: [
            { id: "newton-first-law", title: "牛顿第一定律", featured: false, multiVariant: false },
            { id: "newton-second-law", title: "牛顿第二定律", featured: true, multiVariant: true },
            { id: "newton-third-law", title: "牛顿第三定律", featured: false, multiVariant: false }
          ]
        }
      ]
    },
    "semester-2": {
      title: "高一物理必修第二册",
      description: "抛体运动、圆周运动、万有引力与宇宙航行、机械能守恒定律",
      modules: [
        {
          id: "module-5",
          title: "第一章 抛体运动",
          concepts: [
            { id: "curve-motion", title: "曲线运动", featured: false, multiVariant: false },
            { id: "projectile-motion", title: "平抛运动", featured: true, multiVariant: true }
          ]
        },
        {
          id: "module-6",
          title: "第二章 圆周运动",
          concepts: [
            { id: "circular-motion", title: "圆周运动", featured: true, multiVariant: true },
            { id: "centripetal-force", title: "向心力", featured: false, multiVariant: false }
          ]
        }
      ]
    }
  }
};

export default function Curriculum() {
  const [match, params] = useRoute("/curriculum/:grade/:semester");
  
  if (!match) return <div>Curriculum not found</div>;

  const gradeData = curriculumData[params.grade as keyof typeof curriculumData];
  const semesterData = gradeData?.[params.semester as keyof typeof gradeData];

  if (!semesterData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <h1 className="text-2xl font-bold">课程内容建设中...</h1>
        <p className="text-muted-foreground">目前仅开放高一第一学期和第二学期内容</p>
        <Link href="/">
          <Button>返回首页</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/">
          <Button variant="ghost" className="gap-2 pl-0 hover:bg-transparent hover:text-primary">
            <ArrowLeft className="h-4 w-4" />
            返回首页
          </Button>
        </Link>
      </div>

      <div className="space-y-4">
        <div className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
          {params.grade === "grade-1" ? "高一" : params.grade === "grade-2" ? "高二" : "高三"}
          <span className="mx-2">•</span>
          {params.semester === "semester-1" ? "第一学期" : "第二学期"}
        </div>
        <h1 className="text-4xl font-bold tracking-tight font-display text-glow">
          {semesterData.title}
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl">
          {semesterData.description}
        </p>
      </div>
      
      <div className="grid gap-8">
        {semesterData.modules.map((module, index) => (
          <div key={module.id} className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700" style={{ animationDelay: `${index * 100}ms` }}>
            <h2 className="text-2xl font-bold font-display flex items-center gap-3 text-foreground/90">
              <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/5 border border-white/10 text-sm font-mono">
                {index + 1}
              </span>
              {module.title}
            </h2>
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {module.concepts.map((concept) => (
                <Link key={concept.id} href={`/concept/${concept.id}`}>
                  <Card className={`glass glass-hover cursor-pointer h-full group transition-all duration-300 ${concept.featured ? 'border-primary/50 bg-primary/5' : ''}`}>
                    <CardHeader className="p-5">
                      <div className="flex justify-between items-start mb-2">
                        <div className={`p-2 rounded-md ${concept.featured ? 'bg-primary/20 text-primary' : 'bg-white/5 text-muted-foreground group-hover:text-primary group-hover:bg-primary/10'} transition-colors`}>
                          {concept.featured ? <Activity className="h-5 w-5" /> : <Atom className="h-5 w-5" />}
                        </div>
                        <div className="flex gap-2">
                          {concept.featured && (
                            <span className="text-xs font-medium px-2 py-1 rounded-full bg-primary/20 text-primary border border-primary/20">
                              重点交互
                            </span>
                          )}
                          {concept.multiVariant && (
                            <span className="text-xs font-medium px-2 py-1 rounded-full bg-rose-100 text-rose-600 border border-rose-200">
                              多方案
                            </span>
                          )}
                        </div>
                      </div>
                      <CardTitle className="text-lg font-medium group-hover:text-primary transition-colors">
                        {concept.title}
                      </CardTitle>
                      <CardDescription className="mt-2 flex items-center text-xs opacity-0 group-hover:opacity-100 transition-opacity text-primary">
                        开始学习 <ArrowRight className="ml-1 h-3 w-3" />
                      </CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
