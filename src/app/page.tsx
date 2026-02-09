'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Car, Shield, Building2, ArrowRight, Zap } from 'lucide-react';
import { initialUsers } from '@/lib/data';
import { useApp } from '@/lib/store';

const roles = [
  {
    key: 'dealership',
    icon: Car,
    label: 'Dealership',
    company: 'Riyadh Cars',
    description: 'Manage inventory & financing applications',
    gradient: 'from-blue-500 to-cyan-400',
    bgHover: 'hover:border-blue-300 hover:shadow-blue-100',
    iconBg: 'bg-blue-50 text-blue-600',
  },
  {
    key: 'sponsor',
    icon: Shield,
    label: 'Sponsor',
    company: 'Carly Finance',
    description: 'Review & approve applications',
    gradient: 'from-brand-500 to-purple-500',
    bgHover: 'hover:border-brand-300 hover:shadow-brand-100',
    iconBg: 'bg-brand-50 text-brand-600',
  },
  {
    key: 'bank',
    icon: Building2,
    label: 'Bank',
    company: 'Raya Financing',
    description: 'Process loans & manage deliveries',
    gradient: 'from-emerald-500 to-teal-400',
    bgHover: 'hover:border-emerald-300 hover:shadow-emerald-100',
    iconBg: 'bg-emerald-50 text-emerald-600',
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { setCurrentUser } = useApp();
  const [hoveredRole, setHoveredRole] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const handleRoleSelect = (roleKey: string) => {
    const user = initialUsers.find((u) => u.role === roleKey);
    if (!user) return;

    setSelectedRole(roleKey);

    setCurrentUser(user);

    setTimeout(() => {
      router.push('/dashboard');
    }, 400);
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-brand-950 to-purple-950" />

      {/* Animated background orbs */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-brand-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse [animation-delay:1s]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-600/10 rounded-full blur-3xl" />
      </div>

      {/* Shimmer bar at top */}
      <div className="absolute top-0 left-0 right-0 h-1 gradient-brand shimmer" />

      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
        }}
      />

      {/* Main content */}
      <div className="relative z-10 w-full max-w-xl mx-auto px-6 animate-fade-in">
        {/* Logo and title area */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-brand shadow-lg shadow-brand-500/25 mb-6">
            <Zap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">
            Carly Finance
          </h1>
          <p className="text-lg text-slate-300 font-light">
            Auto Financing Platform
          </p>
        </div>

        {/* Card container */}
        <div className="bg-white/[0.07] backdrop-blur-2xl border border-white/[0.1] rounded-3xl p-8 shadow-2xl">
          <p className="text-center text-sm text-slate-400 font-medium uppercase tracking-wider mb-6">
            Select your role to continue
          </p>

          {/* Role cards */}
          <div className="space-y-3">
            {roles.map((role) => {
              const Icon = role.icon;
              const isSelected = selectedRole === role.key;
              const isHovered = hoveredRole === role.key;

              return (
                <button
                  key={role.key}
                  onClick={() => handleRoleSelect(role.key)}
                  onMouseEnter={() => setHoveredRole(role.key)}
                  onMouseLeave={() => setHoveredRole(null)}
                  disabled={selectedRole !== null}
                  className={`
                    w-full group relative flex items-center gap-4 p-4 rounded-2xl border transition-all duration-300 text-left
                    ${
                      isSelected
                        ? 'bg-white/20 border-white/30 scale-[0.98]'
                        : 'bg-white/[0.04] border-white/[0.08] hover:bg-white/[0.1] hover:border-white/20 hover:scale-[1.01]'
                    }
                    disabled:cursor-not-allowed
                  `}
                >
                  {/* Icon container */}
                  <div
                    className={`
                      flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300
                      bg-gradient-to-br ${role.gradient} shadow-lg
                      ${isHovered ? 'scale-110 shadow-xl' : ''}
                    `}
                  >
                    <Icon className="w-6 h-6 text-white" />
                  </div>

                  {/* Text content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-white font-semibold text-base">
                        {role.company}
                      </span>
                      <span className="px-2 py-0.5 text-[11px] font-medium rounded-full bg-white/10 text-slate-300 uppercase tracking-wide">
                        {role.label}
                      </span>
                    </div>
                    <p className="text-sm text-slate-400">{role.description}</p>
                  </div>

                  {/* Arrow */}
                  <div
                    className={`
                      flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300
                      ${isHovered ? 'bg-white/10 translate-x-0.5' : 'bg-transparent'}
                    `}
                  >
                    <ArrowRight
                      className={`w-4 h-4 transition-all duration-300 ${
                        isHovered ? 'text-white' : 'text-slate-500'
                      }`}
                    />
                  </div>

                  {/* Selection loading indicator */}
                  {isSelected && (
                    <div className="absolute inset-0 rounded-2xl overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent shimmer" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-slate-500 mt-8">
          Powered by Carly Finance Platform v1.0
        </p>
      </div>
    </div>
  );
}
