
import { useState } from "react";
import "./LandingPage.css";
import contactLinkLogo from "./assets/images/Contact_Link_Logo.png";
import contactLinkWhiteLogo from "./assets/images/ContactExpert_White_Logo.png";

const popularServices = [
  { name: "Plumber", icon: "🚰" },
  { name: "Electrician", icon: "⚡" },
  { name: "Maid", icon: "🧹" },
  { name: "Cook", icon: "👨‍🍳" },
  { name: "Laundry", icon: "🧺" },
  { name: "Milkman", icon: "🥛" },
  { name: "Security Guard", icon: "🛡️" },
  { name: "Pujari", icon: "🛕" },
  { name: "Carpenter", icon: "🔧" },
  { name: "Painter", icon: "🖌️" },
  { name: "Driver", icon: "🚘" },
];

const categories = [
  { name: "Household Services", description: "Maid, Cook, Laundry", icon: "🏠" },
  { name: "Home Repair", description: "Plumber, Electrician", icon: "🛠️" },
  { name: "Daily Needs", description: "Milk, Grocery, Water", icon: "🛒" },
  { name: "Security", description: "Guard, Watchman", icon: "🛡️" },
  { name: "Religious Services", description: "Pandit, Pujari", icon: "🪷" },
  { name: "Healthcare", description: "Doctor, Nurse", icon: "❤️" },
  { name: "Family Care", description: "Babysitter, Caretaker", icon: "👶" },
  { name: "Vehicle Services", description: "Driver, Mechanic", icon: "🚙" },
  { name: "Education", description: "Tutor, Teacher", icon: "🎓" },
  { name: "Beauty & Personal Care", description: "Barber, Beautician", icon: "✂️" },
  { name: "Food & Catering", description: "Tiffin, Cook", icon: "🍴" },
  { name: "Events", description: "Photographer, Decorator", icon: "🎉" },
];

type LandingPageProps = {
  onGetStarted: () => void;
  onLogin: () => void;
};

function LandingPage({
  onGetStarted,
  onLogin,
}: LandingPageProps) {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  // const [language, setLanguage] = useState("English");

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const params = new URLSearchParams({
      search,
      location,
    });

    window.location.href = `/experts?${params.toString()}`;
  };

  const handleServiceClick = (service: string) => {
    window.location.href = `/experts?search=${encodeURIComponent(service)}`;
  };

  return (
    <div className="landing-page">

      {/* HEADER */}
      <header className="landing-header">
        <a href="/" className="landing-logo">
          <img src={contactLinkLogo} alt="ContactExpert Logo" />
        </a>

        <nav className="landing-nav">
          <a href="/" className="active-nav">⌂ Home</a>
          <a href="/categories">Categories⌄</a>
          <a href="/register-expert">Register as Expert</a>
          <a href="/about">About Us</a>
          <a href="/contact">Contact Us</a>
        </nav>

        <div className="landing-header-actions">
          {/* <select
            className="language-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label="Select language"
          >
            <option value="English">🌐 English</option>
            <option value="हिन्दी">हिन्दी</option>
            <option value="मराठी">मराठी</option>
          </select> */}

          <button
            type="button"
            className="login-btn"
            onClick={onLogin}
          >
            ♙ Login
          </button>

          <button
            type="button"
            className="signup-btn"
            onClick={onGetStarted}
          >
            Sign Up
          </button>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="landing-hero">
        <div className="hero-content">
          <h1>
            Find the Right Expert
            <span>Near You</span>
          </h1>

          <p className="hero-description">
            Connect directly with trusted local service providers.
          </p>

          <form className="hero-search" onSubmit={handleSearch}>
            <div className="search-input-group">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search plumber, electrician, maid..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="location-input-group">
              <span>📍</span>
              <input
                type="text"
                placeholder="Select city / area"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <button type="submit" className="search-btn">
              Search Experts
            </button>
          </form>

          <div className="hero-features">
            <span>🛡️ Trusted Professionals</span>
            <span>🤝 Direct Contact</span>
            <span>⭐ Quality Services</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-tagline">
            Local Services.
            <br />
            Just a Click Away!
          </div>

          <div className="family-illustration">
            <div className="family-circle">
              <span>👨‍👩‍👧</span>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR SERVICES */}
      <section className="landing-section popular-section">
        <h2 className="section-heading">Popular Services</h2>

        <div className="popular-services">
          {popularServices.map((service) => (
            <button
              type="button"
              className="service-card"
              key={service.name}
              onClick={() => handleServiceClick(service.name)}
            >
              <span className="service-icon">{service.icon}</span>
              <span>{service.name}</span>
            </button>
          ))}

          <a href="/categories" className="view-all-card">
            <span>⠿</span>
            View All
            <span>→</span>
          </a>
        </div>
      </section>

      {/* BROWSE CATEGORIES + EXPERT BANNER */}
      <section className="landing-section browse-section">
        <div className="browse-categories">
          <div className="section-title-row">
            <h2 className="section-heading">Browse Categories</h2>
            <a href="/categories">View All Categories →</a>
          </div>

          <div className="categories-grid">
            {categories.map((category) => (
              <a
                href={`/categories?name=${encodeURIComponent(category.name)}`}
                className="category-card"
                key={category.name}
              >
                <span className="category-icon">{category.icon}</span>
                <div>
                  <h3>{category.name}</h3>
                  <p>{category.description}</p>
                </div>
              </a>
            ))}
          </div>
        </div>

        <div className="expert-banner">
          <div className="expert-banner-content">
            <h2>Are you a Service Provider?</h2>
            <p>
              Register your business and connect directly with customers
              in your area.
            </p>
            <a href="/register-expert" className="expert-register-btn">
              Register as an Expert →
            </a>
          </div>

          <div className="expert-banner-icon">👷</div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="landing-footer">
        <a href="/" className="footer-logo">
          <img src={contactLinkWhiteLogo} alt="ContactExpert Logo" />
        </a>

        <nav className="footer-links">
          <a href="/">Home</a>
          <span>|</span>
          <a href="/categories">Categories</a>
          <span>|</span>
          <a href="/register-expert">Register</a>
          <span>|</span>
          <a href="/about">About Us</a>
          <span>|</span>
          <a href="/contact">Contact Us</a>
          <span>|</span>
          <a href="/privacy-policy">Privacy Policy</a>
          <span>|</span>
          <a href="/terms">Terms & Conditions</a>
        </nav>

        <div className="footer-social">
          <a href="#" aria-label="Facebook">f</a>
          <a href="#" aria-label="YouTube">▶</a>
          <a href="#" aria-label="WhatsApp">◉</a>
          <a href="#" aria-label="LinkedIn">in</a>
        </div>

        {/* <div className="footer-languages">
          <span>Available in:</span>
          <div>
            <button onClick={() => setLanguage("English")}>English</button>
            <button onClick={() => setLanguage("हिन्दी")}>हिन्दी</button>
            <button onClick={() => setLanguage("मराठी")}>मराठी</button>
          </div>
        </div> */}
      </footer>

    </div>
  );
}

export default LandingPage;
