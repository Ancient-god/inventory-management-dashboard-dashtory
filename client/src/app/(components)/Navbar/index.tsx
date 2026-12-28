"use client";

import { useAppDispatch, useAppSelector } from "@/app/redux";
import { setIsDarkMode, setIsSidebarCollapsed } from "@/state";
import { Menu, Moon, Search, Settings, Sun } from "lucide-react";
import Link from "next/link";

export default function Navbar() {
  const dispatch = useAppDispatch();
  const { isSidebarCollapsed, isDarkMode } = useAppSelector(state => state.global);
  return <header className="mb-7 flex items-center justify-between gap-3">
    <div className="flex items-center gap-3">
      <button aria-label="Toggle navigation" className="rounded-xl border bg-white p-3" onClick={() => dispatch(setIsSidebarCollapsed(!isSidebarCollapsed))}><Menu size={18}/></button>
      <Link href="/products" className="flex items-center gap-2 rounded-xl border bg-white px-3 py-3"><Search size={18}/> <span className="hidden sm:inline">Search catalogue</span></Link>
    </div>
    <div className="flex items-center gap-3">
      <button aria-label={isDarkMode ? "Use light theme" : "Use dark theme"} onClick={() => dispatch(setIsDarkMode(!isDarkMode))} className="rounded-xl border bg-white p-3">{isDarkMode ? <Sun size={18}/> : <Moon size={18}/>}</button>
      <Link aria-label="Settings" href="/settings" className="rounded-xl border bg-white p-3"><Settings size={18}/></Link>
    </div>
  </header>;
}
