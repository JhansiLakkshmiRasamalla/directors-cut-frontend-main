import { useLocation, useNavigate } from "react-router-dom";

const menuItems = [
  { label: "Dashboard", path: "/dashboard", icon: "grid" },
  { label: "My projects", path: "/dashboard", icon: "film" },
  { label: "Characters", path: "/characters", icon: "users" },
  { label: "AI assistant", path: "/ai-assistant", icon: "sparkle" },
  { label: "Pitch decks", path: "/pitch-decks", icon: "doc" },
];

const icons = {
  grid: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2" y="2" width="5" height="5" rx="1" />
      <rect x="9" y="2" width="5" height="5" rx="1" />
      <rect x="2" y="9" width="5" height="5" rx="1" />
      <rect x="9" y="9" width="5" height="5" rx="1" />
    </svg>
  ),
  film: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2" y="3" width="12" height="10" rx="2" />
      <path d="M5 3v10M11 3v10M2 6h3M11 6h3M2 10h3M11 10h3" />
    </svg>
  ),
  users: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="6" cy="5" r="2.5" />
      <path d="M2 13c0-2.2 1.8-4 4-4s4 1.8 4 4" />
      <circle cx="11" cy="5.5" r="1.5" />
      <path d="M14 13c0-1.7-1.3-3-3-3" />
    </svg>
  ),
  sparkle: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M8 1v4M8 11v4M1 8h4M11 8h4M3 3l2.5 2.5M10.5 10.5L13 13M13 3l-2.5 2.5M5.5 10.5L3 13" />
    </svg>
  ),
  doc: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M4 2h5l4 4v8a1 1 0 01-1 1H4a1 1 0 01-1-1V3a1 1 0 011-1z" />
      <path d="M9 2v4h4M6 9h4M6 12h2" />
    </svg>
  ),
};

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (item) => {
    if (item.label === "My projects") return false;
    return location.pathname === item.path || location.pathname.startsWith(item.path + "/");
  };

  return (
    <aside style={styles.sidebar}>
      <div style={styles.logoSection} onClick={() => navigate("/dashboard")}>
        <div style={styles.logoIcon}>DC</div>
        <span style={styles.logoText}>Director's cut</span>
      </div>

      <div style={styles.menuLabel}>Menu</div>
      {menuItems.map((item) => (
        <div
          key={item.label}
          onClick={() => navigate(item.path)}
          style={{
            ...styles.menuItem,
            ...(isActive(item) ? styles.menuItemActive : {}),
          }}
        >
          <span style={styles.menuIcon}>{icons[item.icon]}</span>
          {item.label}
        </div>
      ))}

      <div style={styles.bottomSection}>
        <div style={styles.helpBox}>
          <p style={styles.helpTitle}>Need help?</p>
          <p style={styles.helpText}>Write one-liners, let AI do the rest</p>
        </div>
      </div>
    </aside>
  );
}

const styles = {
  sidebar: {
    width: "240px",
    background: "#FFFFFF",
    borderRight: "1px solid #E8E6E1",
    padding: "20px 14px",
    display: "flex",
    flexDirection: "column",
    flexShrink: 0,
    minHeight: "100vh",
  },
  logoSection: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "32px",
    cursor: "pointer",
    padding: "0 4px",
  },
  logoIcon: {
    width: "36px",
    height: "36px",
    borderRadius: "10px",
    background: "linear-gradient(135deg, #534AB7, #7F77DD)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    fontSize: "12px",
    fontWeight: 700,
    letterSpacing: "0.5px",
  },
  logoText: {
    fontWeight: 700,
    fontSize: "16px",
    color: "#1a1a1a",
    letterSpacing: "-0.3px",
  },
  menuLabel: {
    fontSize: "10px",
    textTransform: "uppercase",
    letterSpacing: "1.2px",
    color: "#bbb",
    marginBottom: "8px",
    paddingLeft: "12px",
    fontWeight: 500,
  },
  menuItem: {
    padding: "10px 12px",
    fontSize: "14px",
    color: "#777",
    borderRadius: "10px",
    cursor: "pointer",
    marginBottom: "2px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    transition: "all 0.15s ease",
  },
  menuItemActive: {
    background: "#EEEDFE",
    color: "#534AB7",
    fontWeight: 600,
  },
  menuIcon: {
    display: "flex",
    alignItems: "center",
    width: "18px",
    height: "18px",
  },
  bottomSection: {
    marginTop: "auto",
    paddingTop: "20px",
  },
  helpBox: {
    background: "#F8F7F4",
    borderRadius: "12px",
    padding: "16px",
  },
  helpTitle: {
    fontSize: "13px",
    fontWeight: 600,
    margin: "0 0 4px",
    color: "#444",
  },
  helpText: {
    fontSize: "12px",
    color: "#999",
    margin: 0,
    lineHeight: 1.4,
  },
};
