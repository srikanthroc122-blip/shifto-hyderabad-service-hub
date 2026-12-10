import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowUpRight, ChevronDown, House, MapPin, Menu, X, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "./auth-context";
export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="SHIFTO home">
      <span className="brand-mark">
        <House strokeWidth={2.4} />
      </span>
      SHIFTO<span className="brand-dot">.</span>
    </Link>
  );
}
export function Header() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [error, setError] = useState("");
  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <Brand />
          <span className="location">
            <MapPin size={16} /> Hyderabad <ChevronDown size={13} />
          </span>
          <nav className={open ? "main-nav is-open" : "main-nav"} aria-label="Main navigation">
            {(
              [
                { to: "/", label: "Home" },
                { to: "/services", label: "Services" },
                { to: "/how-it-works", label: "How it works" },
                { to: "/about", label: "About us" },
              ] as const
            ).map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={path === item.to ? "nav-active" : ""}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            {user ? (
              <>
                <Button variant="ghost" asChild>
                  <Link
                    to={
                      user.role === "admin"
                        ? "/admin"
                        : user.role === "provider"
                          ? "/provider"
                          : "/dashboard"
                    }
                  >
                    My account
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  onClick={async () => {
                    try {
                      await logout();
                      await navigate({ to: "/auth" });
                    } catch (e) {
                      setError(e instanceof Error ? e.message : "Could not sign out");
                    }
                  }}
                >
                  Sign out
                </Button>
              </>
            ) : (
              <Button variant="ghost" asChild>
                <Link to="/auth">Log in</Link>
              </Button>
            )}
            <Button asChild className="book-nav">
              <Link to="/booking">
                Book a service <ArrowUpRight />
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
      </header>
      {error && (
        <p className="notice error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Brand />
          <p>
            A little help at home.
            <br />A little more time for life.
          </p>
          <span className="footer-location">
            <MapPin size={14} /> Hyderabad, India
          </span>
        </div>
        <div>
          <h4>Explore</h4>
          <Link to="/services">Our services</Link>
          <Link to="/how-it-works">How it works</Link>
          <Link to="/about">About SHIFTO</Link>
        </div>
        <div>
          <h4>Here to help</h4>
          <Link to="/contact">Contact us</Link>
          <Link to="/dashboard">My bookings</Link>
          <Link to="/auth">Customer account</Link>
        </div>
        <div>
          <h4>Work with SHIFTO</h4>
          <p>
            Great skills deserve
            <br />
            great opportunities.
          </p>
          <Link to="/provider">
            Provider portal <ArrowRight size={14} />
          </Link>
          <Link to="/admin">
            Admin portal <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} SHIFTO. All rights reserved.</span>
        <span>Made for a better everyday.</span>
      </div>
    </footer>
  );
}
