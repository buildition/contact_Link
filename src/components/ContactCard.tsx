
import type { MouseEvent } from "react";

type RowData = Record<string, string | number | boolean | null | undefined>;

type ContactCardProps = {
  row: RowData;
  originalIndex: number;
  headers: string[];
  filterType: "my" | "expert" | "all";

  contactName: string;
  profession: string;
  cityState: string;

  expertCount: number;
  isVerified: boolean;
  verifiedByName: string;
  isAddedByCurrentUser: boolean;
  isInExpertList: boolean;

  getDisplayContact: (row: RowData) => string;
  isContactHeader: (header: string) => boolean;

  onExpertBadgeClick: (
    row: RowData,
    event: MouseEvent
  ) => void;

  onEdit: (index: number) => void;
  onDelete: (index: number) => void;
  onAddToExpertList: (row: RowData) => void;
  onRemoveFromExpertList: (row: RowData) => void;

  disabled: boolean;
};

function ContactCard({
  row,
  originalIndex,
  headers,
  filterType,
  contactName,
  profession,
  cityState,
  expertCount,
  isVerified,
  verifiedByName,
  isAddedByCurrentUser,
  isInExpertList,
  getDisplayContact,
  isContactHeader,
  onExpertBadgeClick,
  onEdit,
  onDelete,
  onAddToExpertList,
  onRemoveFromExpertList,
  disabled,
}: ContactCardProps) {
  return (
    <details className="contact-card">

      {/* Always-visible clickable header */}
      <summary className="contact-card-header">

        <div className="contact-avatar">
          {contactName.charAt(0).toUpperCase()}
        </div>

        <div className="contact-card-title">
          <h3>
            <span className="contact-name">
              {contactName}
            </span>

            <span className="contact-badges">

              {expertCount > 1 && (
                <span className="expert-count-wrapper">

                  <span
                    className="expert-count-badge"
                    role="button"
                    tabIndex={0}
                    title="View people who added this expert"
                    onClick={(event) =>
                      onExpertBadgeClick(row, event)
                    }
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" ||
                        event.key === " "
                      ) {
                        event.preventDefault();
                        event.stopPropagation();
                        onExpertBadgeClick(row, event as any);
                      }
                    }}
                  >
                    ★ {expertCount - 1}
                  </span>

                  <span className="expert-tooltip">
                    <span className="tooltip-star">★</span>

                    {expertCount - 1}{" "}
                    {expertCount - 1 === 1
                      ? "person has"
                      : "people have"}{" "}
                    added this contact to their Expert List
                  </span>

                </span>
              )}

              {isVerified && (
                <span className="verified-badge">
                  <span className="verified-icon">✓</span>

                  <span className="verified-text">
                    Verified by {verifiedByName}
                  </span>
                </span>
              )}

            </span>
          </h3>

          <div className="contact-profession-location">

            <span className="contact-profession">
              {profession.replace(/_/g, " ")}
            </span>

            <span> | </span>

            <span>
              {cityState && (
                <small className="contact-location">
                  📍 {cityState}
                </small>
              )}
            </span>

          </div>
        </div>

        <span className="card-toggle-text">
          <span className="view-text">View</span>
          <span className="close-text">Hide</span>
        </span>

      </summary>

      {/* Expandable content */}
      <div className="contact-card-content">

        <div className="contact-card-details">

          {headers
            .filter((header) => {
              const normalizedHeader = header
                .trim()
                .toLowerCase()
                .replace(/\s+/g, "");

              if (
                normalizedHeader === "name" ||
                normalizedHeader === "profession" ||
                normalizedHeader === "email" ||
                normalizedHeader === "emailaddress" ||
                normalizedHeader === "contactvisibletoall"
              ) {
                return false;
              }

              if (
                filterType === "my" &&
                normalizedHeader === "addedby"
              ) {
                return false;
              }

              return true;
            })
            .map((header) => (
              <div
                className={`contact-detail ${
                  [
                    "contact",
                    "servicelocation",
                    "address",
                    "addedby",
                  ].includes(
                    header.trim().toLowerCase().replace(/\s+/g, "")
                  )
                    ? "contact-detail-highlight"
                    : ""
                }`}
                key={header}
              >
                <label>
                  {header.trim().toLowerCase().replace(/\s+/g, "") ===
                  "address"
                    ? "Service Location"
                    : header}
                </label>

                <span>
                  {header
                    .trim()
                    .toLowerCase()
                    .replace(/[\s_-]/g, "") === "addedby"
                    ? String(row[header] ?? "").replace(
                        /\s*\(\d{10}\)/g,
                        ""
                      )
                    : isContactHeader(header)
                      ? getDisplayContact(row)
                      : String(row[header] ?? "") || "Not provided"}
                </span>
              </div>
            ))}

        </div>

        {/* Contact actions */}
        <div className="contact-card-actions">

          {/* My Contacts: Edit and Delete */}
          {filterType === "my" && !isVerified && (
            <>
              <button
                type="button"
                className="action-btn edit-btn"
                onClick={() => onEdit(originalIndex)}
                disabled={disabled}
              >
                Edit
              </button>

              <button
                type="button"
                className="action-btn delete-btn"
                onClick={() => onDelete(originalIndex)}
                disabled={disabled}
              >
                Delete
              </button>
            </>
          )}

          {/* All Contacts: Add or Remove from Expert List */}
          {filterType === "all" && !isAddedByCurrentUser && (
            <>
              {!isInExpertList ? (
                <button
                  type="button"
                  className="action-btn expert-btn"
                  onClick={() => onAddToExpertList(row)}
                >
                  Add to Expert List
                </button>
              ) : (
                <button
                  type="button"
                  className="action-btn delete-btn"
                  onClick={() => onRemoveFromExpertList(row)}
                >
                  Remove from Expert List
                </button>
              )}
            </>
          )}

          {/* Expert List: Remove from Expert List */}
          {filterType === "expert" && (
            <button
              type="button"
              className="action-btn delete-btn"
              onClick={() => onRemoveFromExpertList(row)}
            >
              Remove from Expert List
            </button>
          )}

        </div>

      </div>
    </details>
  );
}

export default ContactCard;
