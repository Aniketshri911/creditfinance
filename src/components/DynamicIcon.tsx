import {
  Gauge,
  CreditCard,
  Banknote,
  Home,
  Briefcase,
  ShieldCheck,
  HeartPulse,
  Car,
  Smartphone,
  Calculator,
  Sparkles,
  Award,
  TrendingUp,
  Landmark,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Gauge,
  CreditCard,
  Banknote,
  Home,
  Briefcase,
  ShieldCheck,
  HeartPulse,
  Car,
  Smartphone,
  Calculator,
  Sparkles,
  Award,
  TrendingUp,
  Landmark,
};

export function DynamicIcon({
  name,
  className = "w-6 h-6",
}: {
  name: string;
  className?: string;
}) {
  const IconComponent = ICON_MAP[name] || Sparkles;
  return <IconComponent className={className} />;
}
