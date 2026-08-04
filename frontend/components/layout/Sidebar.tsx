"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Mic,
  PenTool,
  Layers,
  Eye,
  BarChart3,
  History,
  FileText,
  Settings,
  Shield,
  Info,
  Brain,
} from "lucide-react";

const sidebarLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/about", label: "About Parkinson's", icon: Info },
  { href: "/predict/voice", label: "Voice Analysis", icon: Mic },
  { href: "/predict/handwriting", label: "Handwriting Analysis", icon: PenTool },
  { href: "/fusion", label: "Fusion Risk Panel", icon: Layers },
  { href: "/xai", label: "Explainable AI (XAI)", icon: Eye },
  { href: "/analytics", label: "Analytics & Benchmarks", icon: BarChart3 },
  { href: "/history", label: "Prediction History", icon: History },
  { href: "/report", label: "PDF Reports", icon: FileText },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/admin", label: "Admin Console", icon: Shield },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 border-r border-slate-100 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl h-screen sticky top-0 p-4 flex flex-col justify-between hidden md:flex">
      <div className="space-y-6">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 px-2">
          <div className="p-2 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 shadow-md shadow-blue-500/20 text-white">
            <Brain className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-slate-100 leading-none">NeuroScan AI</h2>
            <span className="text-[10px] text-slate-400 font-semibold">Clinical Decision Support</span>
          </div>
        </Link>

        {/* Navigation items */}
        <nav className="space-y-1">
          {sidebarLinks.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== "/" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                  active
                    ? "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400 font-bold shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-blue-600 dark:text-blue-400" : "text-slate-400"}`} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-100 dark:border-slate-800 pt-3 px-2 text-[10px] text-slate-400">
        <p>NeuroScan AI v2.0.0</p>
        <p>© 2026 Parkinson's Medical AI</p>
      </div>
    </aside>
  );
}
