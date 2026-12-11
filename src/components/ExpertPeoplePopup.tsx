
export type ExpertPerson = {
  name: string;
  profession: string;
  contact?: string;
};

type ExpertPeoplePopupProps = {
  show: boolean;
  expertName: string;
  people: ExpertPerson[];
  loading: boolean;
  onClose: () => void;
};

function ExpertPeoplePopup({
  show,
  expertName,
  people,
  loading,
  onClose,
}: ExpertPeoplePopupProps) {
  if (!show) return null;

  return (
    <div
      className="expert-popup-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="expert-popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="expert-popup-title"
      >
        <div className="expert-popup-header">
          <div>
            <h2 id="expert-popup-title">Expert List</h2>
            <p>
              People who added {expertName} to their Expert List
            </p>
          </div>

          <button
            type="button"
            className="expert-popup-close"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="expert-popup-content">
          {loading ? (
            <p className="expert-popup-message">
              Loading people...
            </p>
          ) : people.length === 0 ? (
            <p className="expert-popup-message">
              No people have added this contact to their Expert List yet.
            </p>
          ) : (
            <div className="expert-people-list">
              {people.map((person, index) => (
                <div
                  className="expert-person-item"
                  key={person.contact || index}
                >
                  <div className="expert-person-avatar">
                    {person.name.charAt(0).toUpperCase()}
                  </div>

                  <div className="expert-person-info">
                    <strong>{person.name}</strong>
                    <span>
                      {person.profession || "Professional"}
                    </span>
                  </div>

                  <span className="expert-person-star">★</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="expert-popup-footer">
          <span>
            {people.length}{" "}
            {people.length === 1 ? "person" : "people"}
          </span>

          <button type="button" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default ExpertPeoplePopup;
