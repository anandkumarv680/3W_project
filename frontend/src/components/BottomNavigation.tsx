import { Link, useLocation } from "react-router-dom";
import { Home, MessageCircle, User as UserIcon } from "lucide-react";
import "./BottomNavigation.css";

interface TabItem {
  to: string;
  label: string;
  icon: typeof Home;
  isActive: (path: string) => boolean;
}

const TABS: TabItem[] = [
  { to: "/feed", label: "Home", icon: Home, isActive: (p) => p === "/feed" },
  {
    to: "/feed",
    label: "Social",
    icon: MessageCircle,
    isActive: (p) => p === "/feed",
  },
  {
    to: "/profile",
    label: "Profile",
    icon: UserIcon,
    isActive: (p) => p === "/profile",
  },
];

export function BottomNavigation() {
  const location = useLocation();

  return (
    <nav className="bottom-nav" aria-label="Primary">
      {TABS.map((tab, index) => {
        const Icon = tab.icon;
        const active = tab.isActive(location.pathname);
        return (
          <Link
            key={`${tab.label}-${index}`}
            to={tab.to}
            className={`bottom-nav-item${active ? " active" : ""}`}
            aria-current={active ? "page" : undefined}
          >
            <Icon size={22} strokeWidth={active ? 2.4 : 2} />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
