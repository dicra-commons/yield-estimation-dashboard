import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './header';

const Layout: React.FC = () => {
    const handleInfoClick = () => {
    window.dispatchEvent(new CustomEvent("openStartupDialog"));
  };

  return (
    <div className="flex flex-col min-h-dvh md:min-h-screen">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[1000] focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-[#C47B55] focus:shadow-lg focus:outline-2 focus:outline-[#C47B55]"
      >
        Skip to main content
      </a>
      <Header onInfoClick={handleInfoClick} />
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 max-w-8xl mx-auto w-full focus:outline-none"
      >
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
