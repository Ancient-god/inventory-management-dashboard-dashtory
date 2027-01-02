"use client";

import { useAppDispatch, useAppSelector } from "@/app/redux";
import { setIsDarkMode, setIsSidebarCollapsed } from "@/state";
import { Menu, Moon, Search, Settings, Sun } from "lucide-react";
import Link from "next/link";
import React from "react";

const Navbar = () => {
  const dispatch = useAppDispatch();
  const isSidebarCollapsed = useAppSelector(
    (state) => state.global.isSidebarCollapsed
  );
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);

  const toggleSidebar = () => {
    dispatch(setIsSidebarCollapsed(!isSidebarCollapsed));
  };

  const toggleDarkMode = () => {
    dispatch(setIsDarkMode(!isDarkMode));
  };

  return (
    <div className="flex justify-between items-center w-full mb-7">
      {/* LEFT SIDE */}
      <div className="flex justify-between items-center gap-5">
        <button
          className="px-3 py-3 bg-gray-100 rounded-full hover:bg-blue-100"
          onClick={toggleSidebar}
          type="button"
          aria-label={isSidebarCollapsed ? "Expand navigation" : "Collapse navigation"}
          aria-expanded={!isSidebarCollapsed}
          aria-controls="primary-navigation"
        >
          <Menu className="w-4 h-4" aria-hidden="true" />
        </button>

        <form action="/products" method="get" role="search" aria-label="Product search" className="flex items-center gap-2">
          <input
            type="search"
            name="search"
            aria-label="Search products"
            placeholder="Search products"
            className="min-w-0 w-28 sm:w-48 md:w-60 px-3 py-2 border-2 border-gray-300 bg-white rounded-lg focus:outline-none focus:border-blue-500"
          />
          <button type="submit" aria-label="Find products" className="p-2 rounded-lg bg-gray-100 hover:bg-blue-100">
            <Search className="w-5 h-5" aria-hidden="true" />
          </button>
        </form>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex justify-between items-center gap-5">
        <div className="hidden md:flex justify-between items-center gap-5">
          <div>
            <button type="button" onClick={toggleDarkMode} aria-label="Dark mode" aria-pressed={isDarkMode}>
              {isDarkMode ? (
                <Sun className="cursor-pointer text-gray-500" size={24} />
              ) : (
                <Moon className="cursor-pointer text-gray-500" size={24} />
              )}
            </button>
          </div>
        </div>
        <Link href="/settings" aria-label="Display settings">
          <Settings className="cursor-pointer text-gray-500" size={24} />
        </Link>
      </div>
    </div>
  );
};

export default Navbar;
