import { Link, useLocation } from "react-router-dom";
import { FileText, Shield } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { useThemeSettings } from "@/hooks/useThemeSettings";

const Navbar = () => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");
  const { logoUrl } = useThemeSettings();

  return (
    <header className="sticky top-0 z-50 border-b bg-card/80 backdrop-blur-lg">
      <div className="flex h-16 items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2.5">
          {logoUrl ? (
            <img src={logoUrl} alt="Logo" className="h-9 w-9 rounded-lg object-contain" />
          ) : (
            <div className="gradient-primary rounded-lg p-2">
              <FileText className="h-5 w-5 text-primary-foreground" />
            </div>
          )}
          <span className="font-display text-xl font-bold tracking-tight text-foreground">
            CAEPHADOX
          </span>
        </Link>

        <nav className="flex items-center gap-3">
          <ThemeToggle />
          {!isAdmin ? (
            <Link
              to="/admin"
              className="flex items-center gap-2 rounded-lg bg-muted px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <Shield className="h-4 w-4" />
              Admin
            </Link>
          ) : (
            <Link
              to="/"
              className="flex items-center gap-2 rounded-lg bg-muted px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <FileText className="h-4 w-4" />
              Browse
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
