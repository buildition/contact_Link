import DashboardHeader from "./DashboardHeader";
import "./ProfilePage.css";

type PrivacySettingsProps = {
  user: {
    name: string;
    profession: string;
    description: string;
    contact: string;
    address: string;
  };
  onBack: () => void;
  onProfileClick: () => void;
  onLogout: () => void;
  isContactVisible: boolean;
  onVisibilityChange: (visible: boolean) => void;
  privacyLoading: boolean;
};

function PrivacySettings({
  user,
  onBack,
  onProfileClick,
  onLogout,
  isContactVisible,
  onVisibilityChange,
  privacyLoading,
}: PrivacySettingsProps) {
  const profession =
    user.profession?.replace(/_/g, " ") || "Member";

  return (
    <div className="contacts-dashboard profile-dashboard">
      <DashboardHeader
        user={user}
        onLogout={onLogout}
        onProfileClick={onProfileClick}
        profileLabel="My Profile"
      />

      <main className="profile-page">
        {/* Page Heading */}
        <div className="profile-page-heading">
          <div>
            <button
              type="button"
              className="profile-back-btn"
              onClick={onBack}
            >
              <span>←</span> Back to Dashboard
            </button>

            <h1>Privacy Setting</h1>
            <p>Control whether your contact appears in the All Contacts list.</p>
          </div>
        </div>

        {/* Profile Banner */}
        <section className="profile-hero-card">
          <div className="profile-hero-pattern"></div>

          <div className="profile-hero-content">
            <div className="profile-page-avatar">
              {user.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <div className="profile-hero-info">
              <h2>{user.name || "User"}</h2>
              <p>{profession}</p>
            </div>
          </div>
        </section>


        {/* Privacy Settings */}
        <section className="delete-account-section privacy-settings-section">
          <div className="privacy-settings-info">
            <h3>My Contact visible to all</h3>
            <p>
              {isContactVisible
                ? "Your contact is visible to all users."
                : "Your contact is not visible to all users."}
            </p>
          </div>

          <label className="privacy-toggle">
          <input
            type="checkbox"
            checked={isContactVisible}
            disabled={privacyLoading}
            onChange={(e) => onVisibilityChange(e.target.checked)}
          />
            <span className="privacy-toggle-slider"></span>
          </label>
        </section>
      </main>
    </div>
  );
}

export default PrivacySettings;