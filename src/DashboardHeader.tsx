import { useEffect, useRef } from "react";
import contactLinkLogo from "./assets/images/Contact_Link_Logo.png";

type DashboardHeaderProps = {
  user: {
    name: string;
    profession: string;
  };
  onLogout: () => void;
  onProfileClick?: () => void;
  onPrivacyClick?: () => void;
  profileLabel?: string;
};

function DashboardHeader({
  user,
  onLogout,
  onProfileClick,
  onPrivacyClick,
  profileLabel = "My Profile",
}: DashboardHeaderProps) {
  const profileDropdownRef = useRef<HTMLDetailsElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const dropdown = profileDropdownRef.current;

      if (dropdown && !dropdown.contains(event.target as Node)) {
        dropdown.open = false;
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const closeDropdown = () => {
    profileDropdownRef.current?.removeAttribute("open");
  };

  const handleProfileClick = () => {
    closeDropdown();
    onProfileClick?.();
  };

  const profession =
    user.profession?.replace(/_/g, " ") || "Member";

  return (
    <header className="welcome-header">
      {/* Logo */}
      <div className="dashboard-brand">
        <img
          src={contactLinkLogo}
          alt="Contact Link"
          className="brand-logo dashboard-logo"
        />
      </div>

      {/* User Profile Dropdown */}
      <details
        className="header-profile-dropdown"
        ref={profileDropdownRef}
      >
        <summary className="header-profile-trigger">
          <div className="header-user-avatar">
            {user.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <span className="header-dropdown-arrow">⋮</span>
        </summary>

        <div className="header-profile-card">
          <div className="header-profile-heading">
            <div className="header-user-avatar large">
              {user.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <div className="header-profile-user-info">
              <h3>{user.name || "User"}</h3>
              <span>{profession}</span>
            </div>
          </div>

          <div className="profile-menu-options">
            <button
              type="button"
              className="profile-menu-item"
              onClick={handleProfileClick}
            >
              <span>{profileLabel}</span>
              <span className="profile-menu-arrow">›</span>
            </button>
            <button
              type="button"
              className="profile-menu-item"
              onClick={() => {
                closeDropdown();
                onPrivacyClick?.();
              }}
            >
              <span>Privacy Setting</span>
              <span className="profile-menu-arrow">›</span>
            </button>
          </div>

          <hr />

          <button
            type="button"
            className="profile-logout-btn"
            onClick={onLogout}
          >
            <span>↪</span>
            Logout
          </button>
        </div>
      </details>
    </header>
  );
}

export default DashboardHeader;
