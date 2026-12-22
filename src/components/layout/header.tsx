import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Accessibility, Sun, Moon, Info } from "lucide-react";
import { AccessibilityMenu } from "@/components/AccessibilityMenu";
import { useTheme } from "@/hooks/use-theme";
import PmybLogo from "@/assets/images/common/pmyb-icon.svg";
// import About from "@/pages/About/About";
import NavDialog from "../DialogBoxes/NavDialog";
import Dicra from "../../assets/images/common/dicra-nabard-undp.png";
import Methodology from "@/pages/Methodology/Methodology";
import { CompareModal } from "../../components/DialogBoxes/CompareModal";
// import Contact from "@/pages/Contact/Contact";

interface HeaderProps {
  onInfoClick?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onInfoClick }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileCompareOpen, setMobileCompareOpen] = useState(false);
  const [mobileMethodologyOpen, setMobileMethodologyOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-white dark:bg-card border-b dark:border-border shadow-sm">
      {/* Desktop Header */}
      <div className="hidden md:flex max-w-8xl mx-auto px-6 py-3 items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="flex items-center">
            <img
              src={Dicra}
              alt="dicra"
              className="max-w-[200px] w-full h-auto object-contain"
            />
          </div>
          <h1 className="text-2xl font-semibold">Yield Estimation System</h1>
        </div>
        <div className="flex items-center space-x-6">
          <nav className="flex space-x-6 text-lg [&>*]:text-gray-700 dark:[&>*]:text-gray-200 [&>*:hover]:text-[#C47B55] transition-colors">
            {/* <NavDialog triggerLabel="About" title="About" content={<About />} /> */}
            {/* <NavDialog triggerLabel="Data" title="Data" content={<Data />} /> */}
            <NavDialog
              triggerLabel="Compare"
              title="Compare Yield Estimations"
              content={<CompareModal />}
            />
            <NavDialog
              triggerLabel="Methodology"
              title="Methodology"
              content={<Methodology />}
            />
            <a
              href={`${import.meta.env.VITE_REACT_DOCS_URL || 'https://docs.dicra.org'}/docs/core-themes/overview/#yield-estimation`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-700 dark:text-gray-200 hover:text-[#C47B55] transition-colors"
            >
              Docs
            </a>
            {/* Feedback Link */}
            {/* <NavDialog
              triggerLabel="Contact"
              title="Contact"
              content={<Contact />}
            /> */}
          </nav>
          {/* Info Button */}
          <button
            onClick={onInfoClick}
            className="w-10 h-10 flex items-center justify-center cursor-pointer rounded-full border border-gray-300 dark:border-border hover:bg-gray-100 dark:hover:bg-accent transition"
            aria-label="Information"
          >
            <Info style={{ color: "#C47B55" }} size={22} />
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="w-10 h-10 flex items-center justify-center cursor-pointer rounded-full border border-gray-300 dark:border-border hover:bg-gray-100 dark:hover:bg-accent transition text-[#C47B55] hc:text-[#AA5932]"
            aria-label="Dark mode"
            aria-pressed={theme === "dark"}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <Sun size={22} /> : <Moon size={22} />}
          </button>
          <button
            type="button"
            onClick={() => setA11yOpen(true)}
            className={`w-10 h-10 flex items-center justify-center cursor-pointer rounded-full border border-gray-300 dark:border-border hover:bg-gray-100 dark:hover:bg-accent transition ${a11yOpen ? "bg-[#C47B55] hc:bg-[#AB613B] text-white" : "text-[#C47B55]"}`}
            aria-label="Accessibility options"
            aria-haspopup="dialog"
            aria-expanded={a11yOpen}
            title="Accessibility options"
          >
            <Accessibility size={22} />
          </button>
          <img
            src={PmybLogo}
            alt="PMYB Logo"
            className="w-10 h-10 object-cover"
          />
        </div>
      </div>

      {/* Mobile Header */}
      <div className="flex md:hidden items-center justify-between px-3 py-3">
        <div className="flex items-center space-x-2 overflow-hidden">
          <Link to="/" className="flex items-center flex-shrink-0">
            <img
              src={Dicra}
              alt="dicra"
              className="w-20 sm:w-24 h-auto object-contain"
            />
          </Link>
          <h1 className="text-xs sm:text-sm font-semibold text-gray-800 dark:text-foreground leading-tight truncate">
            Yield Estimation System
          </h1>
        </div>

        <div className="flex items-center space-x-2 flex-shrink-0">
          {/* Info button */}
          <button
            onClick={onInfoClick}
            className="w-8 h-8 flex items-center justify-center cursor-pointer rounded-full border border-gray-300 dark:border-border hover:bg-gray-100 dark:hover:bg-accent transition"
            aria-label="Information"
          >
            <Info style={{ color: "#C47B55" }} size={18} />
          </button>
          {/* Hamburger button */}
          <button
            className="p-1 text-gray-700 dark:text-gray-200 hover:text-black dark:hover:text-white"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      {/* Mobile menu panel */}
      {mobileOpen && (
        <div className="md:hidden fixed top-0 left-0 w-full h-full bg-white dark:bg-card z-50 flex flex-col items-center justify-center space-y-8 text-xl font-medium">
          <div className="absolute top-6 left-6 flex items-center space-x-2">
            <Link
              to="/"
              className="flex items-center space-x-2"
              onClick={() => setMobileOpen(false)}
            >
              <img
                src={Dicra}
                alt="dicra"
                className="max-w-[120px] w-full h-auto object-contain"
              />
              <img
                src={PmybLogo}
                alt="PMYB Logo"
                className="w-10 h-10 object-cover"
              />
            </Link>
          </div>

          <button
            className="absolute top-6 right-6 text-gray-700 dark:text-gray-200"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <X size={28} />
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              setMobileCompareOpen(true);
            }}
            className="text-gray-700 dark:text-gray-200 hover:text-[#C47B55] cursor-pointer transition-colors"
          >
            Compare
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              setMobileMethodologyOpen(true);
            }}
            className="text-gray-700 dark:text-gray-200 hover:text-[#C47B55] cursor-pointer transition-colors"
          >
            Methodology
          </button>
          <a
            href={`${import.meta.env.VITE_REACT_DOCS_URL || 'https://docs.dicra.org'}/docs/core-themes/overview/#yield-estimation`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileOpen(false)}
            className="text-gray-700 hover:text-[#C47B55] transition-colors"
          >
            Docs
          </a>
        </div>
      )}
      <NavDialog
        open={mobileCompareOpen}
        onOpenChange={setMobileCompareOpen}
        showTrigger={false}
        triggerLabel="Compare"
        title="Compare Yield Estimations"
        content={<CompareModal />}
      />
      <NavDialog
        open={mobileMethodologyOpen}
        onOpenChange={setMobileMethodologyOpen}
        showTrigger={false}
        triggerLabel="Methodology"
        title="Methodology"
        content={<Methodology />}
      />
      <AccessibilityMenu open={a11yOpen} onClose={() => setA11yOpen(false)} />
    </header>
  );
};

export default Header;
