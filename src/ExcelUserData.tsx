import { useEffect, useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./App.css";
import Select from "react-select";
import ProfilePage from "./ProfilePage";
import "./ProfilePage.css";
import DashboardHeader from "./DashboardHeader";
import PrivacySettings from "./PrivacySettings";


type RowData = Record<string, string | number | boolean | null | undefined>;

type ExcelDataProps = {
  user: {
    name: string;
    profession: string;
    description: string;
    contact: string;
    address: string;
    password: string;
  };
  onLogout: () => void;
  onUpdateUser: (updatedDetails: {
    name: string;
    profession: string;
    description: string;
    contact: string;
    address: string;
  }) => Promise<void>;

  // Privacy settings from App.tsx
  isContactVisible: boolean;
  onVisibilityChange: (visible: boolean) => Promise<void>;
};

const API_URL =
  "https://script.google.com/macros/s/AKfycbx5D31vVEkjBSiZlyZl5A9QXFMEgINc8Q06q521AcWwKq5LJV-THm9OnTzhqPvK0uEXvg/exec";

function ExcelData({
  user,
  onLogout,
  onUpdateUser,
  isContactVisible,
  onVisibilityChange,
}: ExcelDataProps) {

  const navigate = useNavigate();
  const location = useLocation();

  const userContact = user.contact;
  const userName = user.name;
  const [filterType, setFilterType] = useState<"my" | "expert" | "all">("my");

const [expertContactIds, setExpertContactIds] = useState<string[]>([]);

const [registeredPersonCount, setRegisteredPersonCount] =
  useState(1);

  const [expertCounts, setExpertCounts] = useState<Record<string, number>>({});

  const [rows, setRows] = useState<RowData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editRow, setEditRow] = useState<RowData>({});
  const [isAdding, setIsAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchProfession, setSearchProfession] = useState("");
  const [showAddPopup, setShowAddPopup] = useState(false);
  const locationRef = useRef<HTMLDivElement>(null);
  const editProfileLocationRef = useRef<HTMLDivElement>(null);
  const [duplicateContact, setDuplicateContact] = useState(false);
  const [nameError, setNameError] = useState("");
  const [contactError, setContactError] = useState("");
  const [privacyLoading, setPrivacyLoading] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);

  type ExpertPerson = {
  name: string;
  profession: string;
  contact?: string;
};

const [showExpertPopup, setShowExpertPopup] = useState(false);
const [selectedExpertName, setSelectedExpertName] = useState("");
const [expertPeople, setExpertPeople] = useState<ExpertPerson[]>([]);
const [expertPeopleLoading, setExpertPeopleLoading] = useState(false);

const handleExpertBadgeClick = async (
  row: RowData,
  event: React.MouseEvent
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
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify({
        action: "getExpertAddedPeople",
        expertContact,
      }),
    });

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.message || "Unable to fetch expert list.");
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


type ProfessionGroup = {
  label: string;
  options: [string, string][];
};

const handleVisibilityChange = async (visible: boolean) => {
  setPrivacyLoading(true);

  try {
    await onVisibilityChange(visible);
  } catch (error) {
    alert(
      error instanceof Error
        ? error.message
        : "Unable to update privacy settings."
    );
  } finally {
    setPrivacyLoading(false);
  }
};

const maskContactNumber = (contact: string) => {
  const number = String(contact || "").replace(/\D/g, "");

  if (number.length <= 4) return number;

  return "*".repeat(number.length - 4) + number.slice(-4);
};

const getDisplayContact = (row: any) => {
  const contact = String(row.Contact || row.contact || "");

  const normalize = (value: any) =>
    String(value || "").replace(/\D/g, "");

  const currentUserContact = normalize(userContact);
  const personContact = normalize(contact);
  const addedBy = normalize(row.AddedBy);

  const isOwnContact =
    personContact === currentUserContact;

  const isAddedByCurrentUser =
    addedBy === currentUserContact;

  const isVisibleToAll =
    row.ContactVisibleToAll !== false &&
    String(row.ContactVisibleToAll).toLowerCase() !== "false";

  if (
    isOwnContact ||
    isAddedByCurrentUser ||
    isVisibleToAll
  ) {
    return contact;
  }

  return maskContactNumber(contact);
};

const fetchRegisteredPersonCount = async (contact: string) => {
  if (!contact) return;

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify({
        action: "getExpertCount",
        expertContact: contact,
      }),
    });

    const result = await response.json();

    if (result.success) {
      setRegisteredPersonCount(result.count);
    }
  } catch (error) {
    console.error("Fetch registered person count error:", error);
  }
};
useEffect(() => {
  fetchRegisteredPersonCount(userContact);
}, [userContact]);

useEffect(() => {
  if (rows.length === 0) return;

  const fetchAllExpertCounts = async () => {
    const uniqueContacts = [
      ...new Set(rows.map((row) => getRowContact(row)).filter(Boolean)),
    ];

    const counts: Record<string, number> = {};

    await Promise.all(
      uniqueContacts.map(async (contact) => {
        try {
          const response = await fetch(API_URL, {
            method: "POST",
            headers: {
              "Content-Type": "text/plain;charset=utf-8",
            },
            body: JSON.stringify({
              action: "getExpertCount",
              expertContact: contact,
            }),
          });

          const result = await response.json();

          if (result.success) {
            counts[contact] = result.count;
          }
        } catch (error) {
          console.error(`Expert count error for ${contact}:`, error);
        }
      })
    );

    setExpertCounts(counts);
  };

  fetchAllExpertCounts();
}, [rows]);

useEffect(() => {
  const fetchExpertList = async () => {
    if (!userContact) return;

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify({
          action: "getExpertList",
          addedBy: userContact,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setExpertContactIds(result.contacts || []);
      } else {
        console.error("Expert List error:", result.message);
      }
    } catch (error) {
      console.error("Fetch Expert List error:", error);
    }
  };

  fetchExpertList();
}, [userContact]);

const professionGroups: ProfessionGroup[] = [
    {
      label: "Healthcare & Medicine",
      options: [
        ["doctor", "Doctor / Physician"],
        ["nurse", "Nurse"],
        ["pharmacist", "Pharmacist"],
        ["dentist", "Dentist"],
        ["surgeon", "Surgeon"],
        ["psychologist", "Psychologist / Therapist"],
        ["physiotherapist", "Physiotherapist"],
        ["veterinarian", "Veterinarian"],
        ["paramedic", "Paramedic / EMT"],
        ["lab_technician", "Medical Lab Technician"],
      ],
    },
    {
      label: "Technology & IT",
      options: [
        ["software_engineer", "Software Engineer / Developer"],
        ["data_scientist", "Data Scientist / Analyst"],
        ["it_support", "IT Support Specialist"],
        ["cybersecurity", "Cybersecurity Analyst"],
        ["web_developer", "Web Developer"],
        ["network_engineer", "Network Engineer"],
        ["ui_ux_designer", "UI/UX Designer"],
        ["product_manager", "Product Manager"],
        ["ai_ml_engineer", "AI / Machine Learning Engineer"],
      ],
    },
    {
      label: "Engineering & Architecture",
      options: [
        ["civil_engineer", "Civil Engineer"],
        ["mechanical_engineer", "Mechanical Engineer"],
        ["electrical_engineer", "Electrical Engineer"],
        ["chemical_engineer", "Chemical Engineer"],
        ["architect", "Architect"],
        ["surveyor", "Surveyor"],
        ["industrial_designer", "Industrial Designer"],
      ],
    },
    {
      label: "Business, Finance & Management",
      options: [
        ["accountant", "Accountant"],
        ["auditor", "Auditor"],
        ["financial_analyst", "Financial Analyst"],
        ["banker", "Banker"],
        ["hr_manager", "Human Resources (HR) Manager"],
        ["business_analyst", "Business Analyst"],
        ["marketing_manager", "Marketing Manager"],
        ["sales_executive", "Sales Executive"],
        ["entrepreneur", "Entrepreneur / Business Owner"],
        ["consultant", "Management Consultant"],
      ],
    },
    {
      label: "Education & Academia",
      options: [
        ["teacher", "School Teacher"],
        ["professor", "University Professor / Lecturer"],
        ["tutor", "Private Tutor"],
        ["researcher", "Academic Researcher"],
        ["librarian", "Librarian"],
        ["principal", "School Principal / Administrator"],
      ],
    },
    {
      label: "Law & Public Policy",
      options: [
        ["lawyer", "Lawyer / Advocate"],
        ["judge", "Judge / Magistrate"],
        ["paralegal", "Paralegal"],
        ["civil_servant", "Civil Servant / Government Officer"],
        ["police_officer", "Police Officer"],
        ["military", "Military / Armed Forces Personnel"],
        ["firefighter", "Firefighter"],
      ],
    },
    {
      label: "Arts, Media & Entertainment",
      options: [
        ["graphic_designer", "Graphic Designer"],
        ["journalist", "Journalist / Reporter"],
        ["writer", "Writer / Author / Editor"],
        ["photographer", "Photographer / Videographer"],
        ["actor", "Actor / Performer"],
        ["musician", "Musician / Singer"],
        ["fashion_designer", "Fashion Designer"],
        ["content_creator", "Content Creator / Influencer"],
      ],
    },
    {
      label: "Science & Environment",
      options: [
        ["scientist", "Scientist"],
        ["biologist", "Biologist"],
        ["chemist", "Chemist"],
        ["physicist", "Physicist"],
        ["environmental_scientist", "Environmental Scientist"],
        ["geologist", "Geologist"],
      ],
    },
    {
      label: "Hospitality, Tourism & Service",
      options: [
        ["chef", "Chef / Cook"],
        ["hotel_manager", "Hotel Manager"],
        ["flight_attendant", "Flight Attendant"],
        ["pilot", "Pilot"],
        ["travel_agent", "Travel Agent / Tour Guide"],
        ["customer_service", "Customer Service Representative"],
        ["retail_worker", "Retail Salesperson"],
      ],
    },
    {
      label: "Skilled Trades & Construction",
      options: [
        ["electrician", "Electrician"],
        ["plumber", "Plumber"],
        ["carpenter", "Carpenter"],
        ["mechanic", "Automotive Mechanic"],
        ["welder", "Welder"],
        ["construction_worker", "Construction Worker"],
        ["driver", "Driver / Chauffeur"],
        ["farmer", "Farmer / Agriculturist"],
      ],
    },
    {
      label: "Other",
      options: [
        ["student", "Student"],
        ["homemaker", "Homemaker"],
        ["freelancer", "Freelancer"],
        ["retired", "Retired"],
        ["unemployed", "Unemployed"],
        ["other", "Other"],
      ],
    },
  ];

  

const [editProfile, setEditProfile] = useState({
  name: user.name || "",
  profession: user.profession || "",
  description: user.description || "",
  contact: user.contact || "",
  address: user.address || "",
});

const [profileNameError, setProfileNameError] = useState("");
const [profileContactError, setProfileContactError] = useState("");
const [profileError, setProfileError] = useState("");

const handleProfileChange = (
  e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
) => {
  const { name } = e.target;
  let { value } = e.target;

  if (name === "name") {
    if (value.length > 50) {
      setProfileNameError("Name cannot exceed 50 characters.");
      return;
    }

    setProfileNameError(
      value.length > 0 && !/^[A-Za-z\s]+$/.test(value)
        ? "Name should contain letters only."
        : ""
    );
  }

  if (name === "contact") {
    value = value.replace(/\D/g, "").slice(0, 10);

    if (value.length > 0 && value.length < 10) {
      setProfileContactError("Please enter a valid 10-digit mobile number.");
    } else if (
      value.length === 10 &&
      !/^[6-9]\d{9}$/.test(value)
    ) {
      setProfileContactError(
        "Mobile number must start with 6, 7, 8, or 9."
      );
    } else {
      setProfileContactError("");
    }
  }

  setEditProfile((prev) => ({
    ...prev,
    [name]: value,
  }));
};

const handleSaveProfile = async () => {
  setProfileError("");

  const enteredName = editProfile.name.trim();
  const enteredContact = editProfile.contact.trim();

  if (!enteredName) {
    setProfileNameError("Name is required.");
    return;
  }

  if (!/^[A-Za-z\s]+$/.test(enteredName)) {
    setProfileNameError("Name should contain letters only.");
    return;
  }

  if (enteredName.length > 50) {
    setProfileNameError("Name cannot exceed 50 characters.");
    return;
  }

  if (!editProfile.profession) {
    setProfileError("Please select your profession.");
    return;
  }

  if (!/^[6-9]\d{9}$/.test(enteredContact)) {
    setProfileContactError(
      "Please enter a valid 10-digit mobile number starting with 6, 7, 8, or 9."
    );
    return;
  }

  if (!editProfile.address.trim()) {
    setProfileError("Please select your service location.");
    return;
  }

  if (editProfile.description.length > 300) {
    setProfileError("Description cannot exceed 300 characters.");
    return;
  }

  try {
    await onUpdateUser({
      name: enteredName,
      profession: editProfile.profession,
      description: editProfile.description,
      contact: enteredContact,
      address: editProfile.address,
    });

    setShowEditProfile(false);
    setError("");
  } catch (error) {
    setProfileError(
      error instanceof Error
        ? error.message
        : "Unable to update profile."
    );
  }
};

const handleDeleteAccount = async () => {
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      body: JSON.stringify({
        action: "deleteAccount",
        contact: user.contact,
      }),
    });

    if (!response.ok) {
      throw new Error("Unable to delete account.");
    }

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.message || "Account deletion failed.");
    }

    // Logout after successful account deletion
    onLogout();
  } catch (error) {
    throw error instanceof Error
      ? error
      : new Error("Unable to delete account. Please try again.");
  }
};

const getCityState = (address: string) => {
  if (!address) return "";

  const parts = address.split(",").map((item) => item.trim());

  // Return only the city name (second-last part)
  return parts.length >= 2 ? parts[parts.length - 3] : parts[0];
};


  // Find the contact column regardless of capitalization.
// const getContactHeader = (row: RowData) =>
//   Object.keys(row).find((header) =>
//     ["contact", "contact number", "mobile", "phone"].includes(
//       header.trim().toLowerCase()
//     )
//   );

  // Keep each row's original index for edit/delete operations.
const getContactHeader = (row: RowData) =>
  Object.keys(row).find((header) =>
    [
      "contact",
      "contactnumber",
      "mobile",
      "mobilenumber",
      "phone",
      "phonenumber",
    ].includes(header.trim().toLowerCase().replace(/[\s_-]/g, ""))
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

  return contactHeader
    ? normalizeContact(row[contactHeader])
    : "";
};

// Check whether the logged-in user added this contact.
const isAddedByCurrentUser = (row: RowData) => {
  const ownerHeader = getOwnerHeader(row);

  if (!ownerHeader) return false;

  const addedBy = String(row[ownerHeader] ?? "");
  const ownerNumbers = addedBy.match(/\((\d{10})\)/g) || [];

  return ownerNumbers.some(
    (owner) =>
      normalizeContact(owner) === normalizeContact(userContact)
  );
};

const addToExpertList = async (row: RowData) => {
  const expertContact = getRowContact(row);

  if (!expertContact) return;

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify({
        action: "addToExpertList",
        addedBy: userContact,
        expertContact: expertContact,
      }),
    });

    const result = await response.json();

    if (!result.success) {
      alert(result.message);
      return;
    }

    setExpertContactIds((prev) =>
      prev.includes(expertContact)
        ? prev
        : [...prev, expertContact]
    );

    alert("Added to Expert List successfully.");
  } catch (error) {
    console.error("Add to Expert List error:", error);
    alert("Unable to add to Expert List. Please try again.");
  }
};

const removeFromExpertList = async (row: RowData) => {
  const expertContact = getRowContact(row);

  if (!expertContact) return;

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify({
        action: "removeFromExpertList",
        addedBy: userContact,
        expertContact: expertContact,
      }),
    });

    const result = await response.json();

    if (!result.success) {
      alert(result.message);
      return;
    }

    setExpertContactIds((prev) =>
      prev.filter((contact) => contact !== expertContact)
    );

    alert("Removed from Expert List successfully.");
  } catch (error) {
    console.error("Remove from Expert List error:", error);
    alert("Unable to remove from Expert List. Please try again.");
  }
};

// Check whether this contact has registered an account.
const isVerifiedContact = (row: RowData) => {
  const contactHeader = getContactHeader(row);
  const ownerHeader = getOwnerHeader(row);

  if (!contactHeader || !ownerHeader) return false;

  const contactNumber = normalizeContact(row[contactHeader]);

  const addedBy = String(row[ownerHeader] ?? "");

  const ownerNumbers = addedBy.match(/\((\d{10})\)/g) || [];

  return ownerNumbers.some(
    (owner) => normalizeContact(owner) === contactNumber
  );
};


const getVerifiedByName = (row: RowData) => {
  const contactHeader = getContactHeader(row);
  const ownerHeader = getOwnerHeader(row);

  if (!contactHeader || !ownerHeader) return "";

  const contactNumber = normalizeContact(row[contactHeader]);
  const addedBy = String(row[ownerHeader] ?? "");

  const owners = addedBy.split(";");

  const verifiedOwner = owners.find((owner) => {
    const match = owner.match(/\((\d{10})\)/);

    return match && normalizeContact(match[1]) === contactNumber;
  });

  return verifiedOwner
    ? verifiedOwner.replace(/\s*\(\d{10}\)/, "").trim()
    : "";
};

const filteredRows = rows
  .map((row, originalIndex) => ({ row, originalIndex }))
  .filter(({ row }) => {
    // My Contacts / All Contacts filter
if (filterType === "my" && !isAddedByCurrentUser(row)) {
  return false;
}

    // Expert List filter
    if (filterType === "expert") {
      const contact = getRowContact(row);

      if (!expertContactIds.includes(contact)) return false;
}

    // Profession filter
    if (searchProfession) {
      const professionHeader = Object.keys(row).find(
        (header) => header.trim().toLowerCase() === "profession"
      );

      if (!professionHeader) return false;

      const profession = String(row[professionHeader] ?? "")
        .trim()
        .toLowerCase();

      if (!profession.includes(searchProfession.toLowerCase())) {
        return false;
      }
    }

    return true;
  });


  useEffect(() => {
    async function fetchExcelData() {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Unable to fetch spreadsheet data.");
        }

        const data: unknown = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("The API did not return a row array.");
        }

        setRows(data as RowData[]);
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
    
  }, []);

useEffect(() => {
  if (!showAddPopup || !locationRef.current) return;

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

    autocomplete.placeholder = "Search your service location...";
    autocomplete.includedRegionCodes = ["in"];

    autocomplete.addEventListener(
      "gmp-select",
      async (event: google.maps.places.PlacePredictionSelectEvent) => {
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
              handleChange(addressHeader, place.formattedAddress);
            }
          }
        } catch (error) {
          console.error("Place selection error:", error);
          setError("Unable to fetch the selected location.");
        }
      }
    );

    locationRef.current.replaceChildren(autocomplete);
  };

  initializeAutocomplete().catch((error) => {
    console.error("Google Maps initialization error:", error);
    setError("Unable to load Google Maps. Please try again.");
  });

  return () => {
    cancelled = true;
    autocomplete?.remove();
  };
}, [showAddPopup]);

useEffect(() => {
  if (!showEditProfile || !editProfileLocationRef.current) return;

  let autocomplete:
    | google.maps.places.PlaceAutocompleteElement
    | null = null;

  let cancelled = false;

  const initializeAutocomplete = async () => {
    const { PlaceAutocompleteElement } =
      (await google.maps.importLibrary(
        "places"
      )) as google.maps.PlacesLibrary;

    if (cancelled || !editProfileLocationRef.current) return;

    autocomplete = new PlaceAutocompleteElement();

    autocomplete.placeholder = "Search your service location...";
    autocomplete.includedRegionCodes = ["in"];

    autocomplete.addEventListener(
      "gmp-select",
      async (event: google.maps.places.PlacePredictionSelectEvent) => {
        try {
          const place = event.placePrediction.toPlace();

          await place.fetchFields({
            fields: ["formattedAddress", "location"],
          });

          if (place.formattedAddress) {
            setEditProfile((prev) => ({
              ...prev,
              address: place.formattedAddress!,
            }));
          }
        } catch (error) {
          console.error("Profile location selection error:", error);
        }
      }
    );

    editProfileLocationRef.current.replaceChildren(autocomplete);
  };

  initializeAutocomplete().catch((error) => {
    console.error("Google Places initialization error:", error);
  });

  return () => {
    cancelled = true;
    autocomplete?.remove();
  };
}, [showEditProfile]);


  const headers = Object.keys(rows[0] ?? editRow);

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






const handleEdit = (originalIndex: number) => {
  setError("");
  setEditingIndex(originalIndex);
  setEditRow({ ...rows[originalIndex] });
  setIsAdding(false);
  setShowAddPopup(true);
};



const isContactHeader = (header: string) =>
  [
    "contact",
    "contactnumber",
    "mobile",
    "mobilenumber",
    "phone",
    "phonenumber",
  ].includes(
    header.trim().toLowerCase().replace(/[\s_-]/g, "")
  );

const isNameHeader = (header: string) =>
  header.trim().toLowerCase() === "name";

const handleChange = (header: string, value: string) => {

  // Name validation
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

  // Mobile number validation - same as Signup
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
      const contactHeader = Object.keys(rows[0] || {}).find(
        (column) => isContactHeader(column)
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
    .replace(/[\s_-]/g, "");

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

  // Check all required fields
  const requiredFieldsValid = headers
    .filter(isRequiredField)
    .every((header) =>
      String(editRow[header] ?? "").trim() !== ""
    );

  // Validate contact number
  const contactHeader = headers.find(isContactHeader);

  const contact = contactHeader
    ? normalizeContact(editRow[contactHeader])
    : "";

  const validContact = /^[6-9]\d{9}$/.test(contact);

  return requiredFieldsValid &&
    validContact &&
    !duplicateContact;
};

  const handleSave = async () => {
    if (isAdding && duplicateContact) {
  setError("Mobile number already exists!");
  return;
}

    if (saving) return;

    if (!isAdding && editingIndex === null) return;

    setError("");
    // Validate required fields when adding a new contact
if (isAdding) {
  const nameHeader = headers.find((header) => isNameHeader(header));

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
        ? { action: "add", row: editRow }
        : {
            action: "update",
            index: editingIndex,
            row: editRow,
          };

      const response = await fetch(API_URL, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Failed to save the row.");
      }

      // Apps Script may return HTTP 200 even when its own code reports an error.
      const result = await response.json();

      if (result?.success === false) {
        throw new Error(result.message || "The server could not save the row.");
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



  const handleDelete = async (originalIndex: number) => {
    if (saving) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this row?"
    );

    if (!confirmed) return;

    setError("");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        body: JSON.stringify({
          action: "delete",
          index: originalIndex,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to delete the row.");
      }

      const result = await response.json();

      if (result?.success === false) {
        throw new Error(result.message || "The server could not delete the row.");
      }

      setRows((previous) =>
        previous.filter((_, index) => index !== originalIndex)
      );

      if (editingIndex === originalIndex) {
        setEditingIndex(null);
        setEditRow({});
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
    }
  };

  // const buttonStyle = {
  //   padding: "7px 12px",
  //   margin: "3px",
  //   cursor: "pointer",
  // } as const;

// PRIVACY SETTINGS ROUTE
if (location.pathname === "/privacy") {
  return (
    <PrivacySettings
      user={{
        name: user.name,
        profession: user.profession,
        description: user.description,
        contact: user.contact,
        address: user.address,
      }}
      onBack={() => navigate("/dashboard")}
      onProfileClick={() => navigate("/profile")}
      onLogout={onLogout}
      isContactVisible={isContactVisible}
      onVisibilityChange={handleVisibilityChange}
      privacyLoading={privacyLoading}
    />
  );
}

// PROFILE ROUTE
if (location.pathname === "/profile") {
  return (
    <ProfilePage
      user={{
        name: user.name,
        profession: user.profession,
        description: user.description,
        contact: user.contact,
        address: user.address,
      }}
      onBack={() => navigate("/dashboard")}
      onLogout={onLogout}
      onDeleteAccount={handleDeleteAccount}
      onPrivacyClick={() => navigate("/privacy")}
      onEdit={() => {
        setEditProfile({
          name: user.name || "",
          profession: user.profession || "",
          description: user.description || "",
          contact: user.contact || "",
          address: user.address || "",
        });

        setProfileNameError("");
        setProfileContactError("");
        setProfileError("");
        setShowEditProfile(true);
      }}
      showEditProfile={showEditProfile}
      editProfile={editProfile}
      professionGroups={professionGroups}
      editProfileLocationRef={editProfileLocationRef}
      profileNameError={profileNameError}
      profileContactError={profileContactError}
      profileError={profileError}
      handleProfileChange={handleProfileChange}
      setEditProfile={setEditProfile}
      handleSaveProfile={handleSaveProfile}
      onCancelEdit={() => {
        setShowEditProfile(false);
        setProfileNameError("");
        setProfileContactError("");
        setProfileError("");
      }}
    />
  );
}


if (loading) return <p>Loading spreadsheet data...</p>;

return (
  <div className="contacts-dashboard">

    {/* Page heading */}

{/* Top header: Logo left, user profile right */}
<DashboardHeader
  user={user}
  onLogout={onLogout}
  onProfileClick={() => navigate("/profile")}
  onPrivacyClick={() => navigate("/privacy")}
/>


{/* Welcome section and Add Contact button */}

<div className="dashboard-welcome-row">
  <div className="welcome-text">
    <span>Welcome back!</span>
    <h2>{user.name}</h2>
  <span className="person-count">
    ({registeredPersonCount} persons in your network)
  </span>
  </div>

  <button
    className="add-contact-btn"
    onClick={handleAdd}
    disabled={isAdding || editingIndex !== null || saving}
  >
    + Add Contact
  </button>
</div>


    {/* {error && (
      <p className="error-message" role="alert">
        {error}
      </p>
    )} */}

    {/* Filters and search */}
    <div className="contacts-toolbar">
<div className="filter-buttons">
  <button
    className={filterType === "my" ? "filter-btn active" : "filter-btn"}
    onClick={() => setFilterType("my")}
  >
    My Contacts
  </button>

  <button
    className={filterType === "expert" ? "filter-btn active" : "filter-btn"}
    onClick={() => setFilterType("expert")}
  >
    Expert List
  </button>

  <button
    className={filterType === "all" ? "filter-btn active" : "filter-btn"}
    onClick={() => setFilterType("all")}
  >
    All Contacts
  </button>
</div>

      <div className="profession-search">
        <input
          type="text"
          placeholder="Search by profession..."
          value={searchProfession}
          onChange={(event) => setSearchProfession(event.target.value)}
        />

        {searchProfession && (
          <button
            type="button"
            className="clear-search"
            onClick={() => setSearchProfession("")}
          >
            Clear
          </button>
        )}
      </div>
    </div>

    {/* Contact cards */}
    {rows.length === 0 ? (
      <div className="empty-state">
        <h3>No contacts available</h3>
        <p>Check your Google Sheet or add a contact.</p>
      </div>
    ) : filteredRows.length === 0 ? (
      <div className="empty-state">
        <h3>No contacts found</h3>
        <p>Try changing your filter or profession search.</p>
      </div>
    ) : (
      <div className="contacts-card-grid">
        {filteredRows.map(({ row, originalIndex }) => {
          const professionHeader = headers.find(
            (header) => header.trim().toLowerCase() === "profession"
          );

          const nameHeader = headers.find(
            (header) => header.trim().toLowerCase() === "name"
          );

          const contactName = nameHeader
            ? String(row[nameHeader] ?? "Unknown User")
            : "Contact";

          const profession = professionHeader
            ? String(row[professionHeader] ?? "Professional")
            : "Professional";

          const addressHeader = headers.find((header) => {
          const normalized = header.trim().toLowerCase().replace(/\s+/g, "");

          return normalized === "address" || normalized === "servicelocation";
          });

          const address = addressHeader
            ? String(row[addressHeader] ?? "")
            : "";

          const cityState = getCityState(address);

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
                  {expertCounts[getRowContact(row)] > 1 && (
                    <span className="expert-count-wrapper">
                    <span
                      className="expert-count-badge"
                      role="button"
                      tabIndex={0}
                      title="View people who added this expert"
                      onClick={(event) => handleExpertBadgeClick(row, event)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          event.stopPropagation();
                          handleExpertBadgeClick(row, event as any);
                        }
                      }}
                    >
                      ★ {expertCounts[getRowContact(row)] - 1}
                    </span>

                      <span className="expert-tooltip">
                        <span className="tooltip-star">★</span>
                        {expertCounts[getRowContact(row)] - 1}{" "}
                        {expertCounts[getRowContact(row)] - 1 === 1
                          ? "person has"
                          : "people have"}{" "}
                        added this contact to their Expert List
                      </span>
                    </span>
                  )}

                  {isVerifiedContact(row) && (
                    <span className="verified-badge">
                      <span className="verified-icon">✓</span>
                      <span className="verified-text">
                        Verified by {getVerifiedByName(row)}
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

                    if (filterType === "my" && normalizedHeader === "addedby") {
                      return false;
                    }

                    return true;
                  })
                  .map((header) => (
                                      <div
                    className={`contact-detail ${
                      ["contact", "servicelocation", "address", "addedby"].includes(
                        header.trim().toLowerCase().replace(/\s+/g, "")
                      )
                        ? "contact-detail-highlight"
                        : ""
                    }`}
                    key={header}
                  >
                      <label>
                        {header.trim().toLowerCase().replace(/\s+/g, "") === "address"
                          ? "Service Location"
                          : header}
                      </label>

                      <span>
                        {header.trim().toLowerCase().replace(/[\s_-]/g, "") === "addedby"
                          ? String(row[header] ?? "").replace(/\s*\(\d{10}\)/g, "")
                          : isContactHeader(header)
                            ? getDisplayContact(row)
                            : String(row[header] ?? "") || "Not provided"}
                      </span>
                    </div>
                  ))}
              </div>

            <div className="contact-card-actions">

              {/* My Contacts: Edit and Delete */}
              {filterType === "my" && !isVerifiedContact(row) && (
                <>
                  <button
                    type="button"
                    className="action-btn edit-btn"
                    onClick={() => handleEdit(originalIndex)}
                    disabled={isAdding || saving}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="action-btn delete-btn"
                    onClick={() => handleDelete(originalIndex)}
                    disabled={isAdding || saving}
                  >
                    Delete
                  </button>
                </>
              )}

              {/* All Contacts: Add to Expert List */}
              {filterType === "all" && !isAddedByCurrentUser(row) && (
                <>
                  {!expertContactIds.includes(getRowContact(row)) ? (
                    <button
                      type="button"
                      className="action-btn expert-btn"
                      onClick={() => addToExpertList(row)}
                    >
                      Add to Expert List
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="action-btn delete-btn"
                      onClick={() => removeFromExpertList(row)}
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
                  onClick={() => removeFromExpertList(row)}
                >
                  Remove from Expert List
                </button>
              )}

            </div>
            </div>
          </details>

          );
        })}
      </div>
    )}

    {/* Add Contact Popup */}
    {showAddPopup && (
      <div
        className="popup-overlay"
        onClick={(event) => {
          if (event.target === event.currentTarget && !saving) {
            handleCancel();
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
                <p className="popup-error-message" role="alert">
                  {error}
                </p>
              )}
            </div>

            <button
              className="popup-close"
              type="button"
              onClick={handleCancel}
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
                {header.trim().toLowerCase().replace(/\s+/g, "") === "address" ||
                header.trim().toLowerCase().replace(/\s+/g, "") === "servicelocation"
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
                    options: group.options.map(([value, label]) => ({
                      value,
                      label,
                    })),
                  }))}
                  value={
                    editRow[header]
                      ? professionGroups
                          .flatMap((group) =>
                            group.options.map(([value, label]) => ({
                              value,
                              label,
                            }))
                          )
                          .find(
                            (option) => option.value === String(editRow[header])
                          ) || {
                            value: String(editRow[header]),
                            label: String(editRow[header]).replace(/_/g, " "),
                          }
                      : null
                  }
                  onChange={(selectedOption) =>
                    handleChange(header, selectedOption?.value || "")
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
                      handleChange(header, event.target.value)
                    }
                    placeholder="Enter description (optional)"
                    maxLength={300}
                    rows={3}
                  />

                  <small className="character-count">
                    {String(editRow[header] ?? "").length}/300 characters
                  </small>
                </>
              ) : (
                header.trim().toLowerCase().replace(/\s+/g, "") === "address" ||
                header.trim().toLowerCase().replace(/\s+/g, "") === "servicelocation"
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
              type={isContactHeader(header) ? "tel" : "text"}
              required={isRequiredField(header)}
              value={String(editRow[header] ?? "")}
              maxLength={isContactHeader(header) ? 10 : undefined}
              inputMode={isContactHeader(header) ? "numeric" : undefined}
              pattern={isContactHeader(header) ? "[6-9][0-9]{9}" : undefined}
              onChange={(event) =>
                handleChange(header, event.target.value)
              }
              placeholder={
                isContactHeader(header)
                  ? "Enter 10-digit mobile number"
                  : `Enter ${header}`
              }
            />

            {isAdding && isContactHeader(header) && contactError && (
              <small className="popup-error-message">
                {contactError}
              </small>
            )}

                  {isNameHeader(header) && nameError && (
                    <small className="popup-error-message">
                      {nameError}
                    </small>
                  )}

                  {isAdding && isContactHeader(header) && duplicateContact && (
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
              onClick={handleCancel}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              className="action-btn save-btn"
              onClick={handleSave}
              disabled={saving || (isAdding && !isFormValid())}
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
    )}
    {showExpertPopup && (
  <div
    className="expert-popup-overlay"
    onClick={(event) => {
      if (event.target === event.currentTarget) {
        setShowExpertPopup(false);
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
          <h2 id="expert-popup-title">
            Expert List
          </h2>
          <p>
            People who added {selectedExpertName} to their Expert List
          </p>
        </div>

        <button
          type="button"
          className="expert-popup-close"
          onClick={() => setShowExpertPopup(false)}
        >
          ×
        </button>
      </div>

      <div className="expert-popup-content">
        {expertPeopleLoading ? (
          <p className="expert-popup-message">
            Loading people...
          </p>
        ) : expertPeople.length === 0 ? (
          <p className="expert-popup-message">
            No people have added this contact to their Expert List yet.
          </p>
        ) : (
          <div className="expert-people-list">
            {expertPeople.map((person, index) => (
              <div
                className="expert-person-item"
                key={person.contact || index}
              >
                <div className="expert-person-avatar">
                  {person.name.charAt(0).toUpperCase()}
                </div>

                <div className="expert-person-info">
                  <strong>{person.name}</strong>
                  <span>{person.profession || "Professional"}</span>
                </div>

                <span className="expert-person-star">★</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="expert-popup-footer">
        <span>
          {expertPeople.length} {expertPeople.length === 1 ? "person" : "people"}
        </span>
        <button
          type="button"
          onClick={() => setShowExpertPopup(false)}
        >
          Close
        </button>
      </div>
    </div>
  </div>
)}

  </div>
);
}

export default ExcelData;