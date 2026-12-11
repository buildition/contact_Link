
import { useEffect, useRef } from "react";
import Select from "react-select";

type RowData = Record<
  string,
  string | number | boolean | null | undefined
>;

type ProfessionGroup = {
  label: string;
  options: [string, string][];
};

type ContactFormPopupProps = {
  show: boolean;
  isAdding: boolean;
  saving: boolean;

  headers: string[];
  editRow: RowData;
  professionGroups: ProfessionGroup[];

  error: string;
  nameError: string;
  contactError: string;
  duplicateContact: boolean;

  isRequiredField: (header: string) => boolean;
  isContactHeader: (header: string) => boolean;
  isNameHeader: (header: string) => boolean;

  onChange: (header: string, value: string) => void;
  onSave: () => void;
  onCancel: () => void;
  onError: (message: string) => void;

  isFormValid: () => boolean;
};

function ContactFormPopup({
  show,
  isAdding,
  saving,
  headers,
  editRow,
  professionGroups,
  error,
  nameError,
  contactError,
  duplicateContact,
  isRequiredField,
  isContactHeader,
  isNameHeader,
  onChange,
  onSave,
  onCancel,
  onError,
  isFormValid,
}: ContactFormPopupProps) {
  const locationRef = useRef<HTMLDivElement>(null);

  // Keep the latest callbacks available without restarting autocomplete
  // every time a form field changes.
  const onChangeRef = useRef(onChange);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onChangeRef.current = onChange;
    onErrorRef.current = onError;
  }, [onChange, onError]);

  // Google Places autocomplete for Service Location
  useEffect(() => {
    if (!show || !locationRef.current) return;

    let autocomplete:
      | google.maps.places.PlaceAutocompleteElement
      | null = null;

    let cancelled = false;

    const initializeAutocomplete = async () => {
      const { PlaceAutocompleteElement } =
        (await google.maps.importLibrary(
          "places"
        )) as google.maps.PlacesLibrary;

      if (cancelled || !locationRef.current) return;

      autocomplete = new PlaceAutocompleteElement();

      autocomplete.placeholder =
        "Search your service location...";

      autocomplete.includedRegionCodes = ["in"];

      autocomplete.addEventListener(
        "gmp-select",
        async (
          event: google.maps.places.PlacePredictionSelectEvent
        ) => {
          try {
            const place = event.placePrediction.toPlace();

            await place.fetchFields({
              fields: ["formattedAddress", "location"],
            });

            if (place.formattedAddress) {
              const addressHeader = headers.find((header) => {
                const normalized = header
                  .trim()
                  .toLowerCase()
                  .replace(/\s+/g, "");

                return (
                  normalized === "address" ||
                  normalized === "servicelocation"
                );
              });

              if (addressHeader) {
                onChangeRef.current(
                  addressHeader,
                  place.formattedAddress
                );
              }
            }
          } catch (error) {
            console.error("Place selection error:", error);
            onErrorRef.current(
              "Unable to fetch the selected location."
            );
          }
        }
      );

      locationRef.current.replaceChildren(autocomplete);
    };

    initializeAutocomplete().catch((error) => {
      console.error("Google Maps initialization error:", error);
      onErrorRef.current(
        "Unable to load Google Maps. Please try again."
      );
    });

    return () => {
      cancelled = true;
      autocomplete?.remove();
    };
  }, [show, headers]);

  if (!show) return null;

  return (
    <div
      className="popup-overlay"
      onClick={(event) => {
        if (
          event.target === event.currentTarget &&
          !saving
        ) {
          onCancel();
        }
      }}
    >
      <div
        className="add-contact-popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-contact-title"
      >
        <div className="popup-header">
          <div>
            <h2 id="add-contact-title">
              {isAdding ? "Add New Contact" : "Edit Contact"}
            </h2>

            <p>Enter professional contact details</p>

            {error && (
              <p
                className="popup-error-message"
                role="alert"
              >
                {error}
              </p>
            )}
          </div>

          <button
            className="popup-close"
            type="button"
            onClick={onCancel}
            disabled={saving}
            aria-label="Close popup"
          >
            ×
          </button>
        </div>

        <div className="popup-form">
          {headers
            .filter((header) => {
              const normalizedHeader = header
                .trim()
                .toLowerCase()
                .replace(/\s+/g, "");

              return (
                normalizedHeader !== "email" &&
                normalizedHeader !== "emailaddress" &&
                normalizedHeader !== "addedby" &&
                normalizedHeader !== "contactvisibletoall"
              );
            })
            .map((header) => (
              <div className="popup-field" key={header}>
                <label>
                  {header.trim().toLowerCase().replace(/\s+/g, "") ===
                    "address" ||
                  header.trim().toLowerCase().replace(/\s+/g, "") ===
                    "servicelocation"
                    ? "Service Location"
                    : header}

                  {isRequiredField(header) && (
                    <span className="required-star">*</span>
                  )}
                </label>

                {header.trim().toLowerCase() === "profession" ? (
                  <Select
                    options={professionGroups.map((group) => ({
                      label: group.label,
                      options: group.options.map(
                        ([value, label]) => ({
                          value,
                          label,
                        })
                      ),
                    }))}
                    value={
                      editRow[header]
                        ? professionGroups
                            .flatMap((group) =>
                              group.options.map(
                                ([value, label]) => ({
                                  value,
                                  label,
                                })
                              )
                            )
                            .find(
                              (option) =>
                                option.value ===
                                String(editRow[header])
                            ) || {
                              value: String(editRow[header]),
                              label: String(editRow[header]).replace(
                                /_/g,
                                " "
                              ),
                            }
                        : null
                    }
                    onChange={(selectedOption) =>
                      onChange(
                        header,
                        selectedOption?.value || ""
                      )
                    }
                    placeholder="Search or select your profession..."
                    isSearchable
                    isClearable
                    className="profession-select"
                    classNamePrefix="profession-select"
                  />
                ) : header.trim().toLowerCase() === "description" ? (
                  <>
                    <textarea
                      value={String(editRow[header] ?? "")}
                      onChange={(event) =>
                        onChange(header, event.target.value)
                      }
                      placeholder="Enter description (optional)"
                      maxLength={300}
                      rows={3}
                    />

                    <small className="character-count">
                      {String(editRow[header] ?? "").length}/300
                      characters
                    </small>
                  </>
                ) : (
                  header
                    .trim()
                    .toLowerCase()
                    .replace(/\s+/g, "") === "address" ||
                  header
                    .trim()
                    .toLowerCase()
                    .replace(/\s+/g, "") === "servicelocation"
                ) ? (
                  <>
                    <div ref={locationRef}></div>

                    {editRow[header] && (
                      <small className="selected-location">
                        Selected: {String(editRow[header])}
                      </small>
                    )}
                  </>
                ) : (
                  <>
                    <input
                      type={
                        isContactHeader(header) ? "tel" : "text"
                      }
                      required={isRequiredField(header)}
                      value={String(editRow[header] ?? "")}
                      maxLength={
                        isContactHeader(header) ? 10 : undefined
                      }
                      inputMode={
                        isContactHeader(header)
                          ? "numeric"
                          : undefined
                      }
                      pattern={
                        isContactHeader(header)
                          ? "[6-9][0-9]{9}"
                          : undefined
                      }
                      onChange={(event) =>
                        onChange(header, event.target.value)
                      }
                      placeholder={
                        isContactHeader(header)
                          ? "Enter 10-digit mobile number"
                          : `Enter ${header}`
                      }
                    />

                    {isAdding &&
                      isContactHeader(header) &&
                      contactError && (
                        <small className="popup-error-message">
                          {contactError}
                        </small>
                      )}

                    {isNameHeader(header) && nameError && (
                      <small className="popup-error-message">
                        {nameError}
                      </small>
                    )}

                    {isAdding &&
                      isContactHeader(header) &&
                      duplicateContact && (
                        <small className="popup-error-message">
                          Mobile number already exists!
                        </small>
                      )}
                  </>
                )}
              </div>
            ))}
        </div>

        <div className="popup-actions">
          <button
            className="action-btn cancel-btn"
            type="button"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            className="action-btn save-btn"
            type="button"
            onClick={onSave}
            disabled={
              saving || (isAdding && !isFormValid())
            }
          >
            {saving
              ? "Saving..."
              : isAdding
                ? "Save Contact"
                : "Update Contact"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ContactFormPopup;
