import React from 'react';
import * as Icons from 'lucide-react';

interface HabitIconProps {
  name: string;
  className?: string;
  size?: number;
}

export default function HabitIcon({ name, className = '', size }: HabitIconProps) {
  // Safe lookup with fallback
  const LucideIcon = (Icons as any)[name] || Icons.HelpCircle;
  return <LucideIcon className={className} size={size} />;
}
