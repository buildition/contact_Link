
import { useEffect, useState } from "react";
import type { MouseEvent } from "react";
import type { RowData } from "./useContacts";
import {
  fetchExpertCount,
  fetchExpertList,
  fetchExpertAddedPeople,
  addExpert,
  removeExpert,
} from "../services/expertApi";

export type ExpertPerson = {
  name: string;
  profession: string;
  contact?: string;
};

type UseExpertListProps = {
  apiUrl: string;
  userContact: string;
  rows: RowData[];
  getRowContact: (row: RowData) => string;
};

export function useExpertList({
  apiUrl,
  userContact,
  rows,
  getRowContact,
}: UseExpertListProps) {
  const [expertContactIds, setExpertContactIds] = useState<string[]>([]);
  const [registeredPersonCount, setRegisteredPersonCount] = useState(1);
  const [expertCounts, setExpertCounts] = useState<Record<string, number>>(
    {}
  );

  const [showExpertPopup, setShowExpertPopup] = useState(false);
  const [selectedExpertName, setSelectedExpertName] = useState("");
  const [expertPeople, setExpertPeople] = useState<ExpertPerson[]>([]);
  const [expertPeopleLoading, setExpertPeopleLoading] = useState(false);

  // Fetch the logged-in user's registered-person count
useEffect(() => {
  if (!userContact) return;

  const fetchRegisteredPersonCount = async () => {
    try {
      const result = await fetchExpertCount(apiUrl, userContact);

      if (result.success) {
        setRegisteredPersonCount(result.count ?? 1);
      }
    } catch (error) {
      console.error("Fetch registered person count error:", error);
    }
  };

  fetchRegisteredPersonCount();
}, [apiUrl, userContact]);

  // Fetch expert counts for all contacts
useEffect(() => {
  if (rows.length === 0) {
    setExpertCounts({});
    return;
  }

  const fetchAllExpertCounts = async () => {
    const uniqueContacts = [
      ...new Set(rows.map(getRowContact).filter(Boolean)),
    ];

    const counts: Record<string, number> = {};

    await Promise.all(
      uniqueContacts.map(async (contact) => {
        try {
          const result = await fetchExpertCount(apiUrl, contact);

          if (result.success) {
            counts[contact] = result.count ?? 0;
          }
        } catch (error) {
          console.error(`Expert count error for ${contact}:`, error);
        }
      })
    );

    setExpertCounts(counts);
  };

  fetchAllExpertCounts();
}, [apiUrl, rows]);

  // Fetch the logged-in user's Expert List
useEffect(() => {
  if (!userContact) return;

  const fetchUserExpertList = async () => {
    try {
      const result = await fetchExpertList(apiUrl, userContact);

      if (result.success) {
        setExpertContactIds(result.contacts || []);
      } else {
        console.error("Expert List error:", result.message);
      }
    } catch (error) {
      console.error("Fetch Expert List error:", error);
    }
  };

  fetchUserExpertList();
}, [apiUrl, userContact]);

  // Open Expert People popup and fetch its people
  const handleExpertBadgeClick = async (
    row: RowData,
    event: MouseEvent
  ) => {
    event.preventDefault();
    event.stopPropagation();

    const expertContact = getRowContact(row);

    if (!expertContact) return;

    const nameHeader = Object.keys(row).find(
      (header) => header.trim().toLowerCase() === "name"
    );

    const expertName = nameHeader
      ? String(row[nameHeader] || "Expert")
      : "Expert";

    setSelectedExpertName(expertName);
    setExpertPeople([]);
    setShowExpertPopup(true);
    setExpertPeopleLoading(true);

    try {
      const result = await fetchExpertAddedPeople(
        apiUrl,
        expertContact
      );

      if (!result.success) {
        throw new Error(
          result.message || "Unable to fetch expert list."
        );
      }

      setExpertPeople(result.people || []);
    } catch (error) {
      console.error("Expert people fetch error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to load Expert List."
      );
    } finally {
      setExpertPeopleLoading(false);
}
  };

  // Add a contact to the logged-in user's Expert List
const addToExpertList = async (row: RowData) => {
  const expertContact = getRowContact(row);

  if (!expertContact) return;

  try {
    const result = await addExpert(
      apiUrl,
      userContact,
      expertContact
    );

    if (!result.success) {
      alert(result.message || "Unable to add to Expert List.");
      return;
    }

    setExpertContactIds((previous) =>
      previous.includes(expertContact)
        ? previous
        : [...previous, expertContact]
    );

    alert("Added to Expert List successfully.");
  } catch (error) {
    console.error("Add to Expert List error:", error);
    alert("Unable to add to Expert List. Please try again.");
  }
};

  // Remove a contact from the logged-in user's Expert List
const removeFromExpertList = async (row: RowData) => {
  const expertContact = getRowContact(row);

  if (!expertContact) return;

  try {
    const result = await removeExpert(
      apiUrl,
      userContact,
      expertContact
    );

    if (!result.success) {
      alert(result.message || "Unable to remove from Expert List.");
      return;
    }

    setExpertContactIds((previous) =>
      previous.filter((contact) => contact !== expertContact)
    );

    alert("Removed from Expert List successfully.");
  } catch (error) {
    console.error("Remove from Expert List error:", error);
    alert("Unable to remove from Expert List. Please try again.");
  }
};

  return {
    expertContactIds,
    registeredPersonCount,
    expertCounts,
    showExpertPopup,
    setShowExpertPopup,
    selectedExpertName,
    expertPeople,
    expertPeopleLoading,
    handleExpertBadgeClick,
    addToExpertList,
    removeFromExpertList,
  };
}
