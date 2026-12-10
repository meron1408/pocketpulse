import React from 'react';
import {
  Home,
  ShoppingCart,
  Coffee,
  GraduationCap,
  Laptop,
  Bus,
  Film,
  HeartPulse,
  ShoppingBag,
  Sparkles,
  Briefcase,
  School,
  Clock,
  Code2,
  Award,
  Users,
  Coins,
  Tag,
} from 'lucide-react';

const ICON_MAP = {
  Home,
  ShoppingCart,
  Coffee,
  GraduationCap,
  Laptop,
  Bus,
  Film,
  HeartPulse,
  ShoppingBag,
  Sparkles,
  Briefcase,
  School,
  Clock,
  Code2,
  Award,
  Users,
  Coins,
  Tag,
};

export default function CategoryIcon({ name, className = 'w-4 h-4', ...props }) {
  const IconComponent = ICON_MAP[name] || Tag;
  return <IconComponent className={className} aria-hidden="true" {...props} />;
}
