import React from "react";
import { NavLink } from "react-router-dom";
import { CalendarDays, ClipboardList, Home, LayoutDashboard, Mail, PlusCircle, Settings } from "lucide-react";
import { ROLES } from "../../lib/auth";

const ITEMS = {
  [ROLES.USER]: [
    { to: "/", label: "Home", icon: Home, end: true },
    { to: "/my-requests", label: "Requests", icon: ClipboardList },
    { to: "/user-request", label: "Ask", icon: PlusCircle, primary: true },
    { to: "/volunteer-opportunities", label: "Projects", icon: CalendarDays },
    { to: "/contact", label: "Contact", icon: Mail },
  ],
  [ROLES.VOLUNTEER]: [
    { to: "/volunteer-home", label: "Dashboard", icon: LayoutDashboard },
    { to: "/volunteer-opportunities", label: "Projects", icon: CalendarDays },
    { to: "/contact", label: "Contact", icon: Mail },
    { to: "/settings", label: "Settings", icon: Settings },
  ],
  [ROLES.ADMIN]: [
    { to: "/admin-dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/volunteer-opportunities", label: "Projects", icon: CalendarDays },
    { to: "/settings", label: "Settings", icon: Settings },
  ],
};

/** Phones only: the main places, always within thumb's reach. */
const TabBar = ({ session }) => (
  <nav className="tabbar" aria-label="Quick navigation">
    {(ITEMS[session.role] || []).map((item) => (
      <NavLink key={item.to} to={item.to} end={item.end} className={`tabbar__item ${item.primary ? "tabbar__item--primary" : ""}`}>
        <item.icon size={21} aria-hidden="true" />
        <span>{item.label}</span>
      </NavLink>
    ))}
  </nav>
);

export default TabBar;
