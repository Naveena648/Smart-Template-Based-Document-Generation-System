import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/react-app/contexts/AuthContext";
import { Button } from "@/react-app/components/ui/button";
import {
  FileText,
  Sparkles,
  Layout,
  Download,
  Shield,
  Zap,
  ArrowRight,
  CheckCircle,
  Lock,
} from "lucide-react";

const features = [
  {
    icon: Layout,
    title: "Visual Template Editor",
    description:
      "Drag-and-drop interface to customize fonts, margins, spacing, and layout with real-time preview.",
  },
  {
    icon: Sparkles,
    title: "AI-Powered Formatting",
    description:
      "Smart text alignment, auto-resizing, and layout optimization powered by machine learning.",
  },
  {
    icon: FileText,
    title: "Multiple Document Types",
    description:
      "Generate professional resumes, invoices, offer letters, reports, and certificates.",
  },
  {
    icon: Download,
    title: "Word & PDF Export",
    description:
      "Download your documents in both .docx and .pdf formats with preserved formatting.",
  },
  {
    icon: Shield,
    title: "Secure & Private",
    description:
      "Your documents and data are encrypted and stored securely with role-based access.",
  },
  {
    icon: Zap,
    title: "Instant Generation",
    description:
      "Fill in your data once and generate professionally formatted documents in seconds.",
  },
];

const templateTypes = [
  { name: "Resume", color: "from-blue-500 to-cyan-500" },
  { name: "Invoice", color: "from-green-500 to-emerald-500" },
  { name: "Offer Letter", color: "from-purple-500 to-pink-500" },
  { name: "Report", color: "from-orange-500 to-amber-500" },
  { name: "Certificate", color: "from-rose-500 to-red-500" },
  { name: "Syllabus", color: "from-indigo-500 to-violet-500" },
];

export default function HomePage() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();

  // Redirect authenticated users to dashboard
  useEffect(() => {
    if (!isPending && user) {
      navigate("/dashboard");
    }
  }, [user, isPending, navigate]);

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-purple-600">
                <FileText className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight">DocuForge</span>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm" className="gap-1.5">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-0 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-3xl" />
          <div className="absolute right-0 top-1/2 h-[400px] w-[400px] rounded-full bg-purple-500/10 blur-3xl" />
        </div>

        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
              <Sparkles className="h-4 w-4" />
              AI-Powered Document Automation
            </div>
            <h1 className="mx-auto max-w-4xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Create Professional Documents{" "}
              <span className="bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                Intelligently
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
              Design templates, enter your data, and let our ML-powered engine generate
              perfectly formatted Word and PDF documents in seconds.
            </p>
            <div className="mt-10 flex items-center justify-center gap-4">
              <Link to="/register">
                <Button size="lg" className="gap-2 px-8">
                  Start Creating
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/templates">
                <Button size="lg" variant="outline" className="px-8">
                  Browse Templates
                </Button>
              </Link>
            </div>
          </div>

          {/* Template Preview Cards - Disabled/Blurred for non-authenticated users */}
          <div className="mt-20">
            <div className="flex flex-wrap items-center justify-center gap-4">
              {templateTypes.map((template) => (
                <div
                  key={template.name}
                  className="group relative overflow-hidden rounded-xl border border-border/50 bg-card p-6 shadow-lg transition-all"
                >
                  {/* Blur overlay when not authenticated */}
                  <div className="absolute inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity z-10 rounded-xl">
                    <div className="text-center">
                      <Lock className="h-6 w-6 text-white mx-auto mb-2" />
                      <p className="text-sm font-semibold text-white">Sign in to access</p>
                    </div>
                  </div>
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${template.color} opacity-5 transition-opacity group-hover:opacity-10`}
                  />
                  <div
                    className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br ${template.color}`}
                  >
                    <FileText className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="font-semibold">{template.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">Template</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-t border-border/50 bg-muted/30 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Everything You Need for Document Automation
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              From template creation to intelligent formatting, DocuForge handles
              every step of your document workflow.
            </p>
          </div>

          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-border/50 bg-card p-6 shadow-sm transition-all hover:border-primary/30 hover:shadow-lg"
              >
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold">{feature.title}</h3>
                <p className="mt-2 text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              How It Works
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              Generate professional documents in three simple steps
            </p>
          </div>

          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Choose a Template",
                description:
                  "Select from our library of professional templates or create your own custom design.",
              },
              {
                step: "02",
                title: "Enter Your Data",
                description:
                  "Fill in the dynamic form fields. Our AI optimizes formatting as you type.",
              },
              {
                step: "03",
                title: "Download & Share",
                description:
                  "Generate your document in Word or PDF format with one click.",
              },
            ].map((item, index) => (
              <div key={item.step} className="relative">
                {index < 2 && (
                  <div className="absolute left-full top-12 hidden w-full border-t-2 border-dashed border-border md:block" />
                )}
                <div className="relative rounded-2xl border border-border/50 bg-card p-8 text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-purple-600 text-2xl font-bold text-white">
                    {item.step}
                  </div>
                  <h3 className="text-xl font-semibold">{item.title}</h3>
                  <p className="mt-3 text-muted-foreground">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t border-border/50 bg-gradient-to-b from-primary/5 to-background py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Ready to Transform Your Document Workflow?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Join thousands of professionals who trust DocuForge for their document
            automation needs.
          </p>
          <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link to="/register">
              <Button size="lg" className="gap-2 px-8">
                Create Free Account
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              No credit card required
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              Free templates included
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              Export to Word & PDF
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-purple-600">
                <FileText className="h-4 w-4 text-white" />
              </div>
              <span className="font-semibold">DocuForge</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2025 DocuForge. Intelligent Document Automation.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
