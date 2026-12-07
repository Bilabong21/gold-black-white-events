import {
  Building2,
  CalendarDays,
  ChevronLeft,
  ClipboardCheck,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Settings,
  UserRound,
  UsersRound,
  UserCog,
  ListChecks,
  MessageSquareWarning,
  Users,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { signOutAdmin, currentAdmin } from "../../lib/admin-auth";
import { graphql } from "../../lib/api";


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
    
  },
  {
    to: "/secretaries",
    label: "Secretary Requests",
    icon: UsersRound,
  },
  {
    to: "/committee-members",
    label: "Committee Members",
    icon: Users,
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
    to: "/calendar",
    label: "Church Calendar",
    icon: CalendarDays,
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
  const navigate = useNavigate();
  const [adminName, setAdminName] = useState('Administrator');
  const [adminRole, setAdminRole] = useState('System Administrator');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    currentAdmin().then(async (user) => {
      if (!user) return;
      try {
        const data = await graphql(
          `query { me { firstName lastName avatarUrl role isSuperAdmin email } }`
        );
        const profile = data?.me;
        if (profile) {
          const name = `${profile.firstName || ''} ${profile.lastName || ''}`.trim();
          setAdminName(name || profile.email || 'Administrator');
          setAdminRole(profile.isSuperAdmin ? 'Super Administrator' : 'Administrator');
          setAvatarUrl(profile.avatarUrl || null);
        }
      } catch {
        // silently fail — name stays as default
      }
    });
  }, []);

  const handleSignOut = async () => {
    await signOutAdmin();
    navigate('/login');
  };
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
          {avatarUrl
            ? <img src={avatarUrl} alt="Profile" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
            : adminName.slice(0, 2).toUpperCase()
          }
        </div>

        <div>
          <strong>{adminName}</strong>
          <span>{adminRole}</span>
        </div>

      </div>

      <button
        type="button"
        onClick={handleSignOut}
        className="side-link sign-out-link"
        style={{ margin: '0 12px 16px', borderRadius: 8, color: '#e57373', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: 'none', border: '1px solid rgba(229,115,115,0.25)', cursor: 'pointer', fontSize: 14 }}
      >
        <LogOut size={17} />
        <span>Sign out</span>
      </button>

    </aside>
  );
}
