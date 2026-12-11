
type DashboardWelcomeProps = {
  userName: string;
  networkCount: number;
  onAddContact: () => void;
  disabled: boolean;
};

function DashboardWelcome({
  userName,
  networkCount,
  onAddContact,
  disabled,
}: DashboardWelcomeProps) {
  return (
    <div className="dashboard-welcome-row">
      <div className="welcome-text">
        <span>Welcome back!</span>
        <h2>{userName}</h2>
        <span className="person-count">
          ({networkCount} persons in your network)
        </span>
      </div>

      <button
        className="add-contact-btn"
        onClick={onAddContact}
        disabled={disabled}
      >
        + Add Contact
      </button>
    </div>
  );
}

export default DashboardWelcome;
