import {
  Building2,
  ChevronLeft,
  ClipboardCheck,
  FolderKanban,
  LayoutDashboard,
  Settings,
  UserRound,
  UsersRound,
  UserCog,
  ListChecks,
  MessageSquareWarning,
} from "lucide-react";

import { NavLink } from "react-router-dom";


const links = [
  {
    to: "/",
    label: "Dashboard",
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: "/requests",
    label: "Event Requests",
    icon: ClipboardCheck,
    badge: "4",
  },
  {
    to: "/secretaries",
    label: "Secretary Requests",
    icon: UsersRound,
  },
  {
    to: "/administrators",
    label: "Administrators",
    icon: UserCog,
  },
  {
    to: "/change-requests",
    label: "Change Requests",
    icon: ListChecks,
  },
  {
    to: "/complaints",
    label: "Complaints",
    icon: MessageSquareWarning,
  },
  {
    to: "/categories",
    label: "Categories",
    icon: FolderKanban,
  },
  {
    to: "/churches",
    label: "Churches & Branches",
    icon: Building2,
  },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({
  open,
  onClose,
}: SidebarProps) {
  return (
    <aside
      className={`admin-sidebar ${
        open ? "is-open" : ""
      }`}
    >
      {/* Brand */}
      <div className="brand">

        <NavLink
          to="/"
          className="brand-logo"
          onClick={onClose}
        >
          <img
            src="/Logos/Logo.jpeg"
            alt="BRCSA Logo"
            className="w-10 h-10 object-contain rounded-full"
          />

          <div>
            <strong>BRCSA</strong>
            <span>Administration</span>
          </div>
        </NavLink>

        <button
          type="button"
          className="sidebar-close"
          onClick={onClose}
          aria-label="Close menu"
        >
          <ChevronLeft size={20} />
        </button>

      </div>

      {/* Main Menu */}
      <div className="nav-label">
        MAIN MENU
      </div>

      <nav className="side-nav">

        {links.map(
          ({
            to,
            label,
            icon: Icon,
            badge,
            end,
          }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `side-link ${
                  isActive ? "active" : ""
                }`
              }
            >
              <Icon size={19} />

              <span>{label}</span>

              {badge && (
                <em>{badge}</em>
              )}
            </NavLink>
          )
        )}

      </nav>

      {/* Account */}
      <div className="nav-label nav-bottom-label">
        ACCOUNT
      </div>

      <nav className="side-nav account-nav">

        <NavLink
          to="/profile"
          onClick={onClose}
          className={({ isActive }) =>
            `side-link ${
              isActive ? "active" : ""
            }`
          }
        >
          <UserRound size={19} />
          <span>My Profile</span>
        </NavLink>

        <NavLink
          to="/settings"
          onClick={onClose}
          className={({ isActive }) =>
            `side-link ${
              isActive ? "active" : ""
            }`
          }
        >
          <Settings size={19} />
          <span>Settings</span>
        </NavLink>

      </nav>

      {/* Logged-in Administrator */}
      <div className="sidebar-user">

        <div className="avatar">
          AM
        </div>

        <div>
          <strong>
            Admin Mokoena
          </strong>

          <span>
            System Administrator
          </span>
        </div>

      </div>

    </aside>
  );
}
