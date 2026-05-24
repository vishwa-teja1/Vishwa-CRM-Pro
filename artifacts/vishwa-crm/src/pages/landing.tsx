import { Link } from "wouter";
import { motion, type Transition } from "framer-motion";
import { ArrowRight, BarChart3, Users, Zap, Shield, ChevronRight, Star, CheckCircle2, Factory, TrendingUp, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";
import { Moon, Sun } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5, ease: "easeOut" } as Transition }),
};

const services = [
  { icon: Target, title: "Lead Tracking", desc: "Capture every prospect with intelligent pipeline stages from first contact to closed deal." },
  { icon: Users, title: "Client Management", desc: "Full client profiles with communication history, payment tracking, and project status." },
  { icon: BarChart3, title: "Performance Analytics", desc: "Real-time dashboards with sales trends, conversion rates, and revenue insights." },
  { icon: Zap, title: "Task Automation", desc: "Kanban-style workflow boards with priority queues and deadline tracking for your BDA team." },
];

const testimonials = [
  { name: "Rajesh Kumar", role: "VP Sales, Metaforge Industries", quote: "Vishwa CRM Pro transformed how our BDA team tracks leads. Conversion rates up 34% in 3 months.", rating: 5 },
  { name: "Priya Sharma", role: "Business Head, TechFab Solutions", quote: "Finally a CRM that understands manufacturing sales cycles. The pipeline view alone is worth it.", rating: 5 },
  { name: "Amit Verma", role: "Sales Director, Precision Works Ltd", quote: "Our team went from spreadsheets to a real command center. Deals closed per quarter doubled.", rating: 5 },
];

const team = [
  { name: "Vishwa", role: "Founder & CEO", initials: "V", color: "bg-primary" },
  { name: "Rahul Singh", role: "Head of Technology", initials: "RS", color: "bg-blue-600" },
  { name: "Ananya Patel", role: "Head of Operations", initials: "AP", color: "bg-indigo-600" },
  { name: "Vikram Nair", role: "Lead Sales Architect", initials: "VN", color: "bg-orange-600" },
];

export default function Landing() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
              <Factory className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">Vishwa CRM Pro</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#services" className="hover:text-foreground transition-colors">Services</a>
            <a href="#team" className="hover:text-foreground transition-colors">Team</a>
            <a href="#testimonials" className="hover:text-foreground transition-colors">Testimonials</a>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Link href="/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button size="sm" className="bg-primary hover:bg-primary/90 text-white">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-6 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute top-40 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-2xl" />
        </div>
        <div className="max-w-7xl mx-auto relative">
          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={0} className="max-w-4xl">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary border border-primary/20 rounded-full px-4 py-1.5 text-sm font-medium mb-8">
              <Factory className="w-3.5 h-3.5" />
              Built for Manufacturing BDAs
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter leading-none mb-6">
              Manufacturing<br />
              <span className="text-primary">Excellence,</span><br />
              Powered by CRM.
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mb-10 leading-relaxed">
              Vishwa Industries' precision-engineered CRM for Business Development Associates. 
              Turn every factory lead into a closed deal — faster, smarter, with zero guesswork.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/register">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white gap-2 text-base h-12 px-8">
                  Get Started Free <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button size="lg" variant="outline" className="gap-2 text-base h-12 px-8">
                  See Dashboard <ChevronRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </motion.div>
          
          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={3} className="mt-16 grid grid-cols-3 gap-8 max-w-lg">
            {[["500+", "BDAs Onboarded"], ["3.2x", "Avg Deal Growth"], ["98%", "Uptime SLA"]].map(([val, label]) => (
              <div key={label} className="text-center">
                <div className="text-3xl font-bold text-primary">{val}</div>
                <div className="text-sm text-muted-foreground mt-1">{label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* About */}
      <section className="py-20 px-6 bg-card/40 border-y border-border">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <div className="inline-flex items-center gap-2 text-primary text-sm font-semibold mb-4">
                <div className="w-8 h-0.5 bg-primary" /> About Us
              </div>
              <h2 className="text-4xl font-bold tracking-tight mb-6">
                Built by a BDA, for BDAs
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Vishwa Industries was founded on a simple insight: manufacturing sales teams deserve better tools. 
                Our CRM was born from years of experience in the field, watching deals slip through cracks 
                in spreadsheets and generic software that didn't understand B2B manufacturing cycles.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Today, Vishwa CRM Pro helps hundreds of BDAs across India track leads, manage client 
                relationships, and hit targets with military precision.
              </p>
              <div className="mt-8 flex flex-col gap-3">
                {["Contract manufacturing specialists", "Multi-industry client support", "Real-time performance tracking", "Role-based team management"].map(item => (
                  <div key={item} className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                    <span className="text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>
            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1}>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Total Leads Tracked", value: "12,400+", icon: Target },
                  { label: "Revenue Attributed", value: "₹48 Cr+", icon: TrendingUp },
                  { label: "Active BDA Teams", value: "120+", icon: Users },
                  { label: "Deals Closed", value: "3,200+", icon: CheckCircle2 },
                ].map(({ label, value, icon: Icon }) => (
                  <div key={label} className="bg-card border border-border rounded-lg p-6">
                    <Icon className="w-6 h-6 text-primary mb-3" />
                    <div className="text-2xl font-bold mb-1">{value}</div>
                    <div className="text-sm text-muted-foreground">{label}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-16">
            <div className="inline-flex items-center gap-2 text-primary text-sm font-semibold mb-4">
              <div className="w-8 h-0.5 bg-primary" /> Services <div className="w-8 h-0.5 bg-primary" />
            </div>
            <h2 className="text-4xl font-bold tracking-tight">Everything your BDA team needs</h2>
            <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">Four core modules, precision-tuned for manufacturing sales cycles.</p>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((s, i) => (
              <motion.div key={s.title} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i * 0.5}
                className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition-colors group">
                <div className="w-10 h-10 bg-primary/10 rounded-md flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <s.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{s.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section id="team" className="py-24 px-6 bg-card/40 border-y border-border">
        <div className="max-w-7xl mx-auto">
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-16">
            <div className="inline-flex items-center gap-2 text-primary text-sm font-semibold mb-4">
              <div className="w-8 h-0.5 bg-primary" /> Our Team <div className="w-8 h-0.5 bg-primary" />
            </div>
            <h2 className="text-4xl font-bold tracking-tight">The minds behind the machine</h2>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {team.map((member, i) => (
              <motion.div key={member.name} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i * 0.3}
                className="text-center bg-card border border-border rounded-lg p-6">
                <div className={`w-16 h-16 ${member.color} rounded-full flex items-center justify-center mx-auto mb-4`}>
                  <span className="text-white font-bold text-lg">{member.initials}</span>
                </div>
                <div className="font-semibold">{member.name}</div>
                <div className="text-sm text-muted-foreground mt-1">{member.role}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-16">
            <div className="inline-flex items-center gap-2 text-primary text-sm font-semibold mb-4">
              <div className="w-8 h-0.5 bg-primary" /> Testimonials <div className="w-8 h-0.5 bg-primary" />
            </div>
            <h2 className="text-4xl font-bold tracking-tight">Trusted by manufacturing leaders</h2>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div key={t.name} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i * 0.3}
                className="bg-card border border-border rounded-lg p-6">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-primary text-primary" />
                  ))}
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed mb-6">"{t.quote}"</p>
                <div>
                  <div className="font-semibold text-sm">{t.name}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{t.role}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 bg-primary/5 border-y border-border">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <h2 className="text-4xl font-bold tracking-tight mb-4">Ready to close more deals?</h2>
            <p className="text-muted-foreground mb-8">Join hundreds of BDAs who trust Vishwa CRM Pro to run their sales pipeline.</p>
            <Link href="/register">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-white gap-2 h-12 px-10">
                Start for Free <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 bg-primary rounded flex items-center justify-center">
                  <Factory className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="font-bold">Vishwa CRM Pro</span>
              </div>
              <p className="text-sm text-muted-foreground">Manufacturing Excellence, Powered by Intelligent CRM.</p>
            </div>
            {[
              { title: "Product", links: ["Dashboard", "Leads", "Clients", "Analytics"] },
              { title: "Company", links: ["About", "Team", "Careers", "Blog"] },
              { title: "Contact", links: ["XXXXXXXXXX", "xxxxxxx@gmail.com", "Vishwa Industries", "India"] },
            ].map(col => (
              <div key={col.title}>
                <div className="font-semibold text-sm mb-4">{col.title}</div>
                <div className="space-y-2">
                  {col.links.map(link => (
                    <div key={link} className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer">{link}</div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-border pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-sm text-muted-foreground">© 2026 Vishwa Industries. All rights reserved.</div>
            <div className="flex gap-4 text-sm text-muted-foreground">
              <span className="hover:text-foreground cursor-pointer">Privacy</span>
              <span className="hover:text-foreground cursor-pointer">Terms</span>
              <span className="hover:text-foreground cursor-pointer">LinkedIn</span>
              <span className="hover:text-foreground cursor-pointer">Twitter</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
