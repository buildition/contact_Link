import { useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./App.css";
import ProfilePage from "./ProfilePage";
import "./ProfilePage.css";
import DashboardHeader from "./DashboardHeader";
import PrivacySettings from "./PrivacySettings";
import ExpertPeoplePopup from "./components/ExpertPeoplePopup";
import DashboardWelcome from "./components/DashboardWelcome";
import DashboardToolbar from "./components/DashboardToolbar";
import ContactCard from "./components/ContactCard";
import ContactFormPopup from "./components/ContactFormPopup";
import { useContacts, type RowData } from "./hooks/useContacts";
import { useExpertList } from "./hooks/useExpertList";
import { useGooglePlaces } from "./hooks/useGooglePlaces";
// import { postContactApi } from "./services/contactApi";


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
  "https://script.google.com/macros/s/AKfycbzJHZRQcd6PLO3MX4r9vtBD_NVmtgPsu_8SY5AwJLajzhNIz1xy4yAvmgKleC7nPYEYmA/exec";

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

  const {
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
} = useContacts({
  apiUrl: API_URL,
  userContact,
  userName,
});

  const [filterType, setFilterType] = useState<"my" | "expert" | "all">("my");


  const [searchProfession, setSearchProfession] = useState("");
  const editProfileLocationRef = useRef<HTMLDivElement>(null);
  const [privacyLoading, setPrivacyLoading] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);

const {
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
} = useExpertList({
  apiUrl: API_URL,
  userContact,
  rows,
  getRowContact,
});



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

useGooglePlaces({
  enabled: showEditProfile,
  containerRef: editProfileLocationRef,
  onPlaceSelected: (address) => {
    setEditProfile((prev) => ({
      ...prev,
      address,
    }));
  },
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

<DashboardWelcome
  userName={user.name}
  networkCount={registeredPersonCount}
  onAddContact={handleAdd}
  disabled={isAdding || editingIndex !== null || saving}
/>


    {/* {error && (
      <p className="error-message" role="alert">
        {error}
      </p>
    )} */}

    {/* Filters and search */}
    <DashboardToolbar
      filterType={filterType}
      onFilterChange={setFilterType}
      searchProfession={searchProfession}
      onSearchChange={setSearchProfession}
    />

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

      const contact = getRowContact(row);

      return (
        <ContactCard
          key={originalIndex}
          row={row}
          originalIndex={originalIndex}
          headers={headers}
          filterType={filterType}
          contactName={contactName}
          profession={profession}
          cityState={cityState}
          expertCount={expertCounts[contact] || 0}
          isVerified={isVerifiedContact(row)}
          verifiedByName={getVerifiedByName(row)}
          isAddedByCurrentUser={isAddedByCurrentUser(row)}
          isInExpertList={expertContactIds.includes(contact)}
          getDisplayContact={getDisplayContact}
          isContactHeader={isContactHeader}
          onExpertBadgeClick={handleExpertBadgeClick}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onAddToExpertList={addToExpertList}
          onRemoveFromExpertList={removeFromExpertList}
          disabled={isAdding || saving}
        />
      );
    })}

      </div>
    )}

    {/* Add / Edit Contact Popup */}
    <ContactFormPopup
      show={showAddPopup}
      isAdding={isAdding}
      saving={saving}
      headers={headers}
      editRow={editRow}
      professionGroups={professionGroups}
      error={error}
      nameError={nameError}
      contactError={contactError}
      duplicateContact={duplicateContact}
      isRequiredField={isRequiredField}
      isContactHeader={isContactHeader}
      isNameHeader={isNameHeader}
      onChange={handleChange}
      onSave={handleSave}
      onCancel={handleCancel}
      onError={setError}
      isFormValid={isFormValid}
/>

    <ExpertPeoplePopup
      show={showExpertPopup}
      expertName={selectedExpertName}
      people={expertPeople}
      loading={expertPeopleLoading}
      onClose={() => setShowExpertPopup(false)}
    />
  </div>
);
}

export default ExcelData;