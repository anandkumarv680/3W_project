import { Link, useLocation, useNavigate } from "react-router-dom";
import { Home, LogOut, MessageCircle, User as UserIcon } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

interface NavItem {
  to: string;
  label: string;
  icon: typeof Home;
}

const NAV_ITEMS: NavItem[] = [
  { to: "/feed", label: "Home", icon: Home },
  { to: "/feed", label: "Social", icon: MessageCircle },
  { to: "/profile", label: "Profile", icon: UserIcon },
];

export function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/feed" className="navbar-brand">
          <span className="navbar-logo">T</span>
          <span className="navbar-title">Social</span>
        </Link>

        <nav className="navbar-links">
          {NAV_ITEMS.map((item, index) => {
            const Icon = item.icon;
            const isActive =
              (item.label === "Social" && location.pathname === "/feed") ||
              (item.to === "/profile" && location.pathname === "/profile") ||
              (item.label === "Home" && location.pathname === "/feed");
            return (
              <Link
                key={`${item.label}-${index}`}
                to={item.to}
                className={`navbar-link${isActive ? " active" : ""}`}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="navbar-right">
          <Link to="/profile" className="navbar-avatar" title={user.username}>
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.username} />
            ) : (
              <span>{user.username.charAt(0).toUpperCase()}</span>
            )}
          </Link>
          <button
            className="navbar-logout"
            onClick={handleLogout}
            title="Log out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
