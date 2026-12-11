
type DashboardToolbarProps = {
  filterType: "my" | "expert" | "all";
  onFilterChange: (value: "my" | "expert" | "all") => void;
  searchProfession: string;
  onSearchChange: (value: string) => void;
};

function DashboardToolbar({
  filterType,
  onFilterChange,
  searchProfession,
  onSearchChange,
}: DashboardToolbarProps) {
  return (
    <div className="contacts-toolbar">
      <div className="filter-buttons">
        <button
          className={filterType === "my" ? "filter-btn active" : "filter-btn"}
          onClick={() => onFilterChange("my")}
        >
          My Contacts
        </button>

        <button
          className={filterType === "expert" ? "filter-btn active" : "filter-btn"}
          onClick={() => onFilterChange("expert")}
        >
          Expert List
        </button>

        <button
          className={filterType === "all" ? "filter-btn active" : "filter-btn"}
          onClick={() => onFilterChange("all")}
        >
          All Contacts
        </button>
      </div>

      <div className="profession-search">
        <input
          type="text"
          placeholder="Search by profession..."
          value={searchProfession}
          onChange={(event) => onSearchChange(event.target.value)}
        />

        {searchProfession && (
          <button
            type="button"
            className="clear-search"
            onClick={() => onSearchChange("")}
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}

export default DashboardToolbar;
