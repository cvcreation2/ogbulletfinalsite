import React, { useState } from 'react';
import { Page } from '../types';

interface NavbarProps {
  currentPage: Page;
  setPage: (page: Page) => void;
  cartCount: number;
  onCartClick?: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ currentPage, setPage, cartCount, onCartClick, isDarkMode, toggleTheme }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleNav = (page: Page) => {
    setPage(page);
    setIsMobileMenuOpen(false);
  };

  const bgColor = isDarkMode ? 'bg-[#050505]/95 backdrop-blur-xl' : 'bg-white/95 backdrop-blur-xl';
  const borderColor = isDarkMode ? 'border-white/10' : 'border-gray-200';
  const textColor = isDarkMode ? 'text-gray-400' : 'text-gray-600';
  const hoverColor = isDarkMode ? 'hover:text-[#D4AF37]' : 'hover:text-black';

  return (
    <nav className={`sticky top-0 z-50 ${bgColor} border-b ${borderColor} transition-all duration-500`}>
      <div className="bg-[#D4AF37] text-black text-[9px] py-1.5 px-4 text-center font-black uppercase tracking-[0.4em] shadow-inner">
        CRYPTO PAYMENTS: 15% REBATE ACTIVE // SECURE GLOBAL LOGISTICS ENABLED
      </div>
      
      <div className="max-w-[1800px] mx-auto px-4 lg:px-12">
        <div className="flex justify-between items-center py-4">
          {/* Mobile Toggle */}
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden text-[#D4AF37] text-2xl"
          >
            <i className={`fas ${isMobileMenuOpen ? 'fa-times' : 'fa-bars'}`}></i>
          </button>

          {/* Logo */}
          <div 
            className="flex items-center space-x-3 cursor-pointer group"
            onClick={() => handleNav(Page.Home)}
          >
            <div className="relative">
               <div className="bg-gradient-to-tr from-[#D4AF37] to-[#8a6d19] p-1.5 rounded-sm transform group-hover:rotate-45 transition-all duration-700 shadow-[0_0_15px_rgba(212,175,55,0.4)]">
                <i className="fas fa-crosshairs text-black text-lg"></i>
              </div>
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black leading-none tracking-tighter italic flex items-center">
                O.G <span className="gold-gradient ml-1.5">BULLETS</span>
              </h1>
              <p className={`text-[8px] ${textColor} font-black tracking-[0.4em] uppercase opacity-70`}>ELITE ARMORY OPS</p>
            </div>
          </div>

          {/* Desktop Items */}
          <div className="hidden lg:flex items-center space-x-8 text-[10px] font-black uppercase tracking-[0.25em]">
            {Object.values(Page).map((page) => (
              <button
                key={page}
                onClick={() => handleNav(page)}
                className={`transition-all whitespace-nowrap relative py-2 ${currentPage === page ? 'text-[#D4AF37]' : `${textColor} ${hoverColor}`}`}
              >
                {page}
                {currentPage === page && (
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#D4AF37] animate-pulse shadow-[0_0_8px_#D4AF37]"></span>
                )}
              </button>
            ))}
          </div>

          {/* Right Side Widgets */}
          <div className="flex items-center space-x-6">
            <button 
              onClick={toggleTheme}
              className={`text-lg transition-all hover:scale-125 ${isDarkMode ? 'text-white' : 'text-black'}`}
              title={isDarkMode ? "LIT_MODE" : "STEALTH_MODE"}
            >
              <i className={`fas ${isDarkMode ? 'fa-bolt' : 'fa-moon'}`}></i>
            </button>

            <div 
              className="relative cursor-pointer group flex items-center space-x-2"
              onClick={onCartClick}
            >
              <div className="relative">
                <i className={`fas fa-shopping-bag text-2xl text-[#D4AF37] group-hover:scale-110 transition-all drop-shadow-[0_0_10px_rgba(212,175,55,0.3)]`}></i>
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[9px] font-black w-4 h-4 flex items-center justify-center rounded-full border border-black shadow-lg">
                    {cartCount}
                  </span>
                )}
              </div>
              <div className="hidden xl:block text-right">
                <div className="text-[8px] text-gray-500 font-black uppercase tracking-widest">CART</div>
                <div className="text-[9px] text-[#D4AF37] font-black uppercase tracking-widest">ACTIVE</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`lg:hidden fixed inset-0 top-[88px] ${isDarkMode ? 'bg-[#050505]/98 backdrop-blur-2xl' : 'bg-white/98 backdrop-blur-2xl'} transition-all duration-500 transform ${isMobileMenuOpen ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'} z-[100]`}>
        <div className="flex flex-col p-12 space-y-8 cyber-grid h-full">
          {Object.values(Page).map((page) => (
            <button
              key={page}
              onClick={() => handleNav(page)}
              className={`text-left text-4xl font-black italic tracking-tighter uppercase ${currentPage === page ? 'text-[#D4AF37]' : isDarkMode ? 'text-white/40 hover:text-white' : 'text-black/40 hover:text-black'}`}
            >
              {page}
            </button>
          ))}
          <div className="pt-12 border-t border-white/5">
             <button 
                onClick={toggleTheme} 
                className={`w-full hud-border py-4 text-center font-black uppercase text-xs tracking-[0.3em] ${isDarkMode ? 'text-white border-white/20' : 'text-black border-black/20'}`}
             >
                SYSTEM_THEME: {isDarkMode ? 'DARK_MODE' : 'LIGHT_MODE'}
             </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;