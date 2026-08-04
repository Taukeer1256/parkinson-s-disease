"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Brain,
  LayoutDashboard,
  Mic,
  PenTool,
  Layers,
  Eye,
  BarChart3,
  History,
  FileText,
  Menu,
  X,
  Shield,
  Info,
} from "lucide-react";
import DarkModeToggle from "@/components/layout/DarkModeToggle";
import { Button } from "@/components/ui/button";

const navLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/about", label: "About", icon: Info },
  { href: "/predict/voice", label: "Voice", icon: Mic },
  { href: "/predict/handwriting", label: "Handwriting", icon: PenTool },
  { href: "/fusion", label: "Fusion", icon: Layers },
  { href: "/xai", label: "XAI", icon: Eye },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/history", label: "History", icon: History },
  { href: "/report", label: "Reports", icon: FileText },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 md:px-8 py-3 border-b border-slate-100 dark:border-slate-800 backdrop-blur-xl bg-white/80 dark:bg-slate-900/80">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2.5 shrink-0">
        <div className="p-2 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 shadow-md shadow-blue-500/20 text-white">
          <Brain className="w-5 h-5" />
        </div>
        <span className="font-display font-bold text-base text-slate-800 dark:text-slate-100 hidden sm:block">
          NeuroScan AI
        </span>
      </Link>

      {/* Desktop Links */}
      <div className="hidden xl:flex items-center gap-1">
        {navLinks.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
                active
                  ? "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400 font-bold"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </Link>
          );
        })}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2">
        <DarkModeToggle />

        <Link href="/fusion" className="btn-neon text-xs px-4 py-2 hidden sm:flex items-center gap-1.5">
          <Layers className="w-4 h-4" />
          <span>Multi-Modal Fusion</span>
        </Link>

        {/* Mobile Menu Button */}
        <Button
          variant="ghost"
          size="icon"
          className="xl:hidden rounded-xl"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </Button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="absolute top-full left-0 right-0 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 p-4 shadow-xl xl:hidden flex flex-col space-y-2">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Icon className="w-4 h-4 text-blue-600" />
              {label}
            </Link>
          ))}
          <Link
            href="/fusion"
            onClick={() => setMobileOpen(false)}
            className="btn-neon text-center py-2.5 rounded-xl font-bold text-sm text-white"
          >
            Start Fusion Diagnosis
          </Link>
        </div>
      )}
    </nav>
  );
}
