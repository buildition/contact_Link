import { useEffect, useState } from "react";
import {
  fetchContacts,
  postContactApi,
} from "../services/contactApi";


import type { RowData } from "../types/contact";
export type { RowData } from "../types/contact";

type UseContactsProps = {
  apiUrl: string;
  userContact: string;
  userName: string;
};

type ApiResponse = {
  success?: boolean;
  message?: string;
};

export function useContacts({
  apiUrl,
  userContact,
  userName,
}: UseContactsProps) {
  const [rows, setRows] = useState<RowData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editRow, setEditRow] = useState<RowData>({});
  const [isAdding, setIsAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showAddPopup, setShowAddPopup] = useState(false);

  const [duplicateContact, setDuplicateContact] = useState(false);
  const [nameError, setNameError] = useState("");
  const [contactError, setContactError] = useState("");

  const headers = Object.keys(rows[0] ?? editRow);

  // Fetch contacts from Google Sheet
// Fetch contacts from Google Sheet
useEffect(() => {
  async function fetchExcelData() {
    try {
      setLoading(true);
      setError("");

      const data = await fetchContacts<RowData>(apiUrl);
      setRows(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading data."
      );
    } finally {
      setLoading(false);
    }
  }

  fetchExcelData();
}, [apiUrl]);

  // Contact column helpers
  const getContactHeader = (row: RowData) =>
    Object.keys(row).find((header) =>
      [
        "contact",
        "contactnumber",
        "mobile",
        "mobilenumber",
        "phone",
        "phonenumber",
      ].includes(header.trim().toLowerCase().replace(/[\s\_-]/g, ""))
    );

  const normalizeContact = (value: unknown) =>
    String(value ?? "").replace(/\D/g, "");

  const getOwnerHeader = (row: RowData) =>
    Object.keys(row).find(
      (header) =>
        header.trim().toLowerCase().replace(/\s+/g, "") === "addedby"
    );

  const getRowContact = (row: RowData) => {
    const contactHeader = getContactHeader(row);
    return contactHeader ? normalizeContact(row[contactHeader]) : "";
  };

  const isAddedByCurrentUser = (row: RowData) => {
    const ownerHeader = getOwnerHeader(row);
    if (!ownerHeader) return false;

    const addedBy = String(row[ownerHeader] ?? "");
    const ownerNumbers = addedBy.match(/\(?(\d{10})\)?/g) || [];

    return ownerNumbers.some(
      (owner) => normalizeContact(owner) === normalizeContact(userContact)
    );
  };

  const isContactHeader = (header: string) =>
    [
      "contact",
      "contactnumber",
      "mobile",
      "mobilenumber",
      "phone",
      "phonenumber",
    ].includes(header.trim().toLowerCase().replace(/[\s\_-]/g, ""));

  const isNameHeader = (header: string) =>
    header.trim().toLowerCase() === "name";

  // Open Add Contact popup
  const handleAdd = () => {
    setError("");
    setDuplicateContact(false);

    if (rows.length === 0) {
      setError("No column headers are available.");
      return;
    }

    const currentHeaders = Object.keys(rows[0]);
    const newRow: RowData = {};

    currentHeaders.forEach((header) => {
      newRow[header] = "";
    });

    const addedByHeader = currentHeaders.find(
      (header) =>
        header.trim().toLowerCase().replace(/\s+/g, "") === "addedby"
    );

    if (addedByHeader) {
      newRow[addedByHeader] = `${userName} (${userContact})`;
    }

    setEditRow(newRow);
    setEditingIndex(null);
    setIsAdding(true);
    setShowAddPopup(true);
    setNameError("");
    setContactError("");
  };

  // Open Edit Contact popup
  const handleEdit = (originalIndex: number) => {
    setError("");
    setEditingIndex(originalIndex);
    setEditRow({ ...rows[originalIndex] });
    setIsAdding(false);
    setShowAddPopup(true);
  };

  // Update popup field values and validate
  const handleChange = (header: string, value: string) => {
    if (isNameHeader(header)) {
      if (value.length > 50) {
        setNameError("Name cannot exceed 50 characters.");
        return;
      }

      setNameError(
        value.length > 0 && !/^[A-Za-z\s]+$/.test(value)
          ? "Name should contain letters only."
          : ""
      );
    }

    if (isContactHeader(header)) {
      const digitsOnly = value.replace(/\D/g, "").slice(0, 10);
      value = digitsOnly;

      if (digitsOnly.length > 0 && !/^[6-9]\d{9}$/.test(digitsOnly)) {
        setContactError(
          digitsOnly.length < 10
            ? "Please enter a valid 10-digit mobile number."
            : "Mobile number must start with 6, 7, 8, or 9."
        );
      } else {
        setContactError("");
      }
    }

    setEditRow((previous) => ({
      ...previous,
      [header]: value,
    }));

    // Check duplicate mobile number only while adding
    if (isAdding && isContactHeader(header)) {
      const enteredContact = normalizeContact(value);

      if (enteredContact.length === 10) {
        const contactHeader = Object.keys(rows[0] || {}).find((column) =>
          isContactHeader(column)
        );

        const alreadyExists = rows.some((row) => {
          const existingContact = normalizeContact(
            contactHeader ? row[contactHeader] : ""
          );
          return existingContact === enteredContact;
        });

        setDuplicateContact(alreadyExists);
      } else {
        setDuplicateContact(false);
      }
    }
  };

  const isRequiredField = (header: string) => {
    const normalized = header
      .trim()
      .toLowerCase()
      .replace(/[\s\_-]/g, "");

    const optionalFields = [
      "description",
      "email",
      "emailaddress",
      "addedby",
      "contactvisibletoall",
    ];

    return !optionalFields.includes(normalized);
  };

  const isFormValid = () => {
    if (!isAdding) return true;

    const requiredFieldsValid = headers
      .filter(isRequiredField)
      .every((header) => String(editRow[header] ?? "").trim() !== "");

    const contactHeader = headers.find(isContactHeader);
    const contact = contactHeader
      ? normalizeContact(editRow[contactHeader])
      : "";

    const validContact = /^[6-9]\d{9}$/.test(contact);

    return requiredFieldsValid && validContact && !duplicateContact;
  };

  // Save new or edited contact
const handleSave = async () => {
  if (isAdding && duplicateContact) {
    setError("Mobile number already exists!");
    return;
  }

  if (saving) return;
  if (!isAdding && editingIndex === null) return;

  setError("");

  if (isAdding) {
    const nameHeader = headers.find(isNameHeader);

    if (nameHeader) {
      const enteredName = String(editRow[nameHeader] ?? "").trim();

      if (!enteredName) {
        setNameError("Name is required.");
        return;
      }

      if (!/^[A-Za-z\s]+$/.test(enteredName)) {
        setNameError("Name should contain letters only.");
        return;
      }

      if (enteredName.length > 50) {
        setNameError("Name cannot exceed 50 characters.");
        return;
      }
    }
  }

  setSaving(true);

  try {
    const payload = isAdding
      ? {
          action: "add",
          row: editRow,
        }
      : {
          action: "update",
          index: editingIndex,
          row: editRow,
        };

    const result = await postContactApi<ApiResponse>(
      apiUrl,
      payload
    );

    if (result?.success === false) {
      throw new Error(
        result.message || "The server could not save the row."
      );
    }

    if (isAdding) {
      setRows((previous) => [...previous, { ...editRow }]);
    } else {
      setRows((previous) =>
        previous.map((row, index) =>
          index === editingIndex ? { ...editRow } : row
        )
      );
    }

    setEditingIndex(null);
    setEditRow({});
    setIsAdding(false);
    setShowAddPopup(false);
    setDuplicateContact(false);
    setNameError("");
    setContactError("");
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : "Unable to save the row. Please try again."
    );
  } finally {
    setSaving(false);
  }
};

  const handleCancel = () => {
    setEditingIndex(null);
    setEditRow({});
    setIsAdding(false);
    setShowAddPopup(false);
    setError("");
    setNameError("");
    setContactError("");
  };

  // Delete contact
const handleDelete = async (originalIndex: number) => {
  if (saving) return;

  const confirmed = window.confirm(
    "Are you sure you want to delete this row?"
  );

  if (!confirmed) return;

  setError("");
  setSaving(true);

  try {
    const result = await postContactApi<ApiResponse>(
      apiUrl,
      {
        action: "delete",
        index: originalIndex,
      }
    );

    if (result?.success === false) {
      throw new Error(
        result.message || "The server could not delete the row."
      );
    }

    setRows((previous) =>
      previous.filter((_, index) => index !== originalIndex)
    );

    if (editingIndex === originalIndex) {
      setEditingIndex(null);
      setEditRow({});
      setShowAddPopup(false);
    } else if (
      editingIndex !== null &&
      editingIndex > originalIndex
    ) {
      setEditingIndex(editingIndex - 1);
    }
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : "Unable to delete the row."
    );
  } finally {
    setSaving(false);
  }
};

  return {
    rows,
    loading,
    error,
    setError,
    headers,
    editingIndex,
    editRow,
    isAdding,
    saving,
    showAddPopup,
    duplicateContact,
    nameError,
    contactError,
    handleAdd,
    handleEdit,
    handleChange,
    handleSave,
    handleCancel,
    handleDelete,
    isRequiredField,
    isFormValid,
    isContactHeader,
    isNameHeader,
    getContactHeader,
    normalizeContact,
    getOwnerHeader,
    getRowContact,
    isAddedByCurrentUser,
  };
}