"use client";

import { useRouter } from "next/navigation";
import { useProfile } from "@/hooks/useProfile";
import LogoutButton from "./LogoutButton";

interface PremiumHeaderProps {
  showNav?: boolean;
}

export default function PremiumHeader({ showNav = true }: PremiumHeaderProps) {
  const router = useRouter();
  const profile = useProfile();

  return (
    <header className="bg-white/95 backdrop-blur-sm shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div
            onClick={() => router.push("/dashboard")}
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow-md group-hover:shadow-xl transition-all">
              <span className="text-white font-bold text-xl">T</span>
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Taskmaker
            </span>
          </div>

          {/* Navigation */}
          {showNav && profile && (
            <nav className="hidden md:flex items-center space-x-6">
              {profile.role === "customer" && (
                <>
                  <NavLink href="/create-task" label="Luo työ" />
                  <NavLink href="/tasks" label="Omat työt" />
                </>
              )}

              {profile.role === "worker" && profile.status === "active" && (
                <>
                  <NavLink href="/ongoing-tasks" label="Meneillään" />
                  <NavLink href="/available-tasks" label="Avoimet työt" />
                  <NavLink href="/my-tasks" label="Omat työt" />
                </>
              )}

              {profile.isAdmin && (
                <>
                  <NavLink href="/admin/dashboard" label="Admin" />
                  <NavLink href="/admin/pending-workers" label="Hyväksyntä" />
                </>
              )}
            </nav>
          )}

          {/* User Info & Logout */}
          <div className="flex items-center space-x-4">
            {profile && (
              <div className="hidden sm:flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center shadow-md">
                  <span className="text-white font-semibold text-sm">
                    {profile.firstName?.charAt(0)}{profile.lastName?.charAt(0)}
                  </span>
                </div>
                <div className="text-sm">
                  <p className="font-semibold text-gray-900">{profile.firstName} {profile.lastName}</p>
                  <p className="text-gray-500 capitalize">{profile.role}</p>
                </div>
              </div>
            )}
            <LogoutButton />
          </div>
        </div>
      </div>
    </header>
  );
}

function NavLink({ href, label }: { href: string; label: string }) {
  const router = useRouter();

  return (
    <button
      onClick={() => router.push(href)}
      className="text-gray-700 hover:text-indigo-600 font-medium text-sm transition-colors relative group"
    >
      {label}
      <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-indigo-600 group-hover:w-full transition-all duration-300"></span>
    </button>
  );
}
