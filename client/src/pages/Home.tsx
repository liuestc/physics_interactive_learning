import { Link } from "wouter";
import { ArrowRight, Atom, BookOpen, Zap, Activity, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  const grades = [
    {
      id: "grade-1",
      title: "高一物理",
      description: "运动描述、相互作用与牛顿运动定律",
      icon: Activity,
      color: "text-emerald-400",
      bg: "bg-emerald-400/10",
      border: "border-emerald-400/20",
      path: "/curriculum/grade-1/semester-1"
    },
    {
      id: "grade-2",
      title: "高二物理",
      description: "电磁学、电路、磁场与电磁感应",
      icon: Zap,
      color: "text-yellow-400",
      bg: "bg-yellow-400/10",
      border: "border-yellow-400/20",
      path: "/curriculum/grade-2/semester-1"
    },
    {
      id: "grade-3",
      title: "高三物理",
      description: "热学、光学、原子物理与近代物理",
      icon: Globe,
      color: "text-blue-400",
      bg: "bg-blue-400/10",
      border: "border-blue-400/20",
      path: "/curriculum/grade-3/semester-1"
    }
  ];

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-neon-blue/20 rounded-full blur-3xl animate-pulse delay-1000" />
        </div>
        
        <div className="flex flex-col items-center text-center space-y-8 max-w-4xl mx-auto">
          <div className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-sm font-medium text-primary backdrop-blur-sm">
            <span className="flex h-2 w-2 rounded-full bg-primary mr-2 animate-ping" />
            教科版高中物理交互式学习平台
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight font-display text-glow bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent">
            探索物理世界的<br />
            <span className="text-primary">量子视界</span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl leading-relaxed">
            通过沉浸式交互体验，将抽象的物理概念转化为直观的视觉盛宴。
            让每一个公式都跃然屏上，让每一次实验都触手可及。
          </p>
          
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/curriculum/grade-1/semester-1">
              <Button size="lg" className="h-12 px-8 text-lg bg-primary hover:bg-primary/90 shadow-[0_0_20px_rgba(139,92,246,0.3)] transition-all hover:scale-105">
                开始探索 <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="h-12 px-8 text-lg border-white/10 bg-white/5 hover:bg-white/10 backdrop-blur-sm">
              了解更多
            </Button>
          </div>
        </div>
      </section>

      {/* Grade Selection */}
      <section className="grid gap-6 md:grid-cols-3">
        {grades.map((grade) => (
          <Link key={grade.id} href={grade.path}>
            <Card className={`glass glass-hover cursor-pointer h-full group border-t-4 ${grade.border}`}>
              <CardHeader>
                <div className={`w-12 h-12 rounded-lg ${grade.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <grade.icon className={`h-6 w-6 ${grade.color}`} />
                </div>
                <CardTitle className="text-2xl font-display group-hover:text-primary transition-colors">
                  {grade.title}
                </CardTitle>
                <CardDescription className="text-base">
                  {grade.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                  进入课程 <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </section>

      {/* Features Grid */}
      <section className="py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold font-display mb-4">为什么选择量子视界？</h2>
          <p className="text-muted-foreground">不仅仅是教材的数字化，更是学习方式的革新</p>
        </div>
        
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {[
            { title: "交互式模拟", desc: "亲手操作物理实验，观察参数变化带来的影响" },
            { title: "可视化概念", desc: "将看不见的场、波、力转化为可见的动态图像" },
            { title: "深度沉浸", desc: "赛博朋克风格界面，激发探索未知的兴趣" },
            { title: "完整体系", desc: "覆盖教科版高中三年全部核心知识点" }
          ].map((feature, i) => (
            <div key={i} className="p-6 rounded-xl bg-white/5 border border-white/10 hover:border-primary/30 transition-colors">
              <h3 className="text-lg font-bold mb-2 text-primary">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
