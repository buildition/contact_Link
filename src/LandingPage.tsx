
import "./LandingPage.css";
import contactLinkLogo from "./assets/images/Contact_Link_Logo.png";

type LandingPageProps = {
  onGetStarted: () => void;
  onLogin: () => void;
};

function LandingPage({
  onGetStarted,
  onLogin,
}: LandingPageProps) {
  return (
    <div className="landing-page">
      <header className="landing-header">
        <div className="landing-logo">
          <img src={contactLinkLogo} alt="Contact Expert Logo" />
          <span>Contact Expert</span>
        </div>

        <nav className="landing-nav">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#features">Features</a>
          <a href="#contact">Contact</a>
        </nav>

        <div className="landing-header-buttons">
          <button className="landing-login" onClick={onLogin}>
            Login
          </button>
          <button className="landing-signup" onClick={onGetStarted}>
            Get Started
          </button>
        </div>
      </header>

      <section className="landing-hero" id="home">
        <div className="landing-hero-content">
          <span className="landing-tagline">
            CONNECT • DISCOVER • GROW
          </span>

          <h1>
            Find the Right Expert.
            <span> Connect with Confidence.</span>
          </h1>

          <p>
            Discover professionals, connect with experts,
            and build your trusted network with Contact Expert.
          </p>

          <div className="landing-hero-buttons">
            <button onClick={onGetStarted}>
              Join Contact Expert →
            </button>
            <button className="hero-login" onClick={onLogin}>
              Login to Your Account
            </button>
          </div>
        </div>
      </section>

      <section className="landing-about" id="about">
        <h2>Welcome to Contact Expert</h2>
        <p>
          Contact Expert helps people discover professionals
          across different industries and build useful
          professional connections.
        </p>
      </section>

      <section className="landing-features" id="features">
        <h2>Everything You Need to Connect</h2>
        <p className="features-subtitle">
          Discover, organize and connect with professionals.
        </p>

        <div className="feature-grid">
          <div className="feature-card">
            <span>👥</span>
            <h3>Find Experts</h3>
            <p>Discover professionals by their profession.</p>
          </div>

          <div className="feature-card">
            <span>📇</span>
            <h3>Manage Contacts</h3>
            <p>Build and manage your personal contact network.</p>
          </div>

          <div className="feature-card">
            <span>📍</span>
            <h3>Location Based Search</h3>
            <p>Find professionals based on their location.</p>
          </div>

          <div className="feature-card">
            <span>🤝</span>
            <h3>Connect with People</h3>
            <p>Discover and connect with registered professionals.</p>
          </div>
        </div>
      </section>

      <section className="landing-cta">
        <h2>Start Building Your Professional Network!</h2>
        <p>Join Contact Expert and discover new connections.</p>
        <button onClick={onGetStarted}>Register Now →</button>
      </section>

      <footer className="landing-footer" id="contact">
        <h3>Contact Expert</h3>
        <p>Connect • Discover • Grow</p>
        <p>© {new Date().getFullYear()} Contact Expert. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default LandingPage;
