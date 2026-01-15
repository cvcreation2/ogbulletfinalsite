import React from 'react';

interface FooterProps {
    isDarkMode?: boolean;
}

const Footer: React.FC<FooterProps> = ({ isDarkMode = false }) => {
  const bg = isDarkMode ? 'bg-[#050505]' : 'bg-gray-50';
  const border = isDarkMode ? 'border-[#1a1a1a]' : 'border-gray-200';
  const text = isDarkMode ? 'text-white' : 'text-black';
  const subText = 'text-gray-500';

  return (
    <footer className={`${bg} border-t ${border} mt-20 transition-colors duration-300`}>
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:text-left">
          <div className="space-y-4">
            <div className="flex items-center justify-center md:justify-start space-x-2">
              <div className="bg-[#b38728] p-1.5 rounded">
                <i className="fas fa-gun text-black text-xl"></i>
              </div>
              <h2 className={`text-2xl font-bold tracking-tighter italic uppercase ${text}`}>
                O.G <span className="gold-gradient">BULLETS</span>
              </h2>
            </div>
            <p className={`${subText} text-sm leading-relaxed max-w-xs mx-auto md:mx-0 font-bold uppercase tracking-tighter`}>
              The premier destination for high-end firearms, ammunition, and custom builds. Serving professional operators globally under OGBULLETS protocols.
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="text-[#b38728] font-bold text-lg tracking-widest uppercase italic">HQ Deployment</h3>
            <p className={`${subText} text-sm font-bold uppercase`}>North Port, Florida, USA</p>
            <p className={`${subText} text-sm font-bold uppercase`}>Email: comms@ogbullets.com</p>
          </div>

          <div className="space-y-4">
             <h3 className="text-[#b38728] font-bold text-lg tracking-widest uppercase italic">Protocol Check</h3>
             <ul className={`${subText} text-xs font-bold uppercase space-y-2`}>
               <li><i className="fas fa-shield-alt mr-2 text-[#b38728]"></i> 256-Bit Encrypted Secure Checkout</li>
               <li><i className="fas fa-shipping-fast mr-2 text-[#b38728]"></i> Discrete Tactical Shipping</li>
               <li><i className="fab fa-bitcoin mr-2 text-[#b38728]"></i> 15% Crypto Rebate Active</li>
             </ul>
          </div>
        </div>

        <div className={`mt-16 pt-8 border-t ${border} text-center ${subText} text-[10px] uppercase font-bold tracking-widest`}>
          <p>© 2026 O.G BULLETS. ALL RIGHTS RESERVED. OGBULLETS TACTICAL.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;