import React, { useState } from 'react';
import { Product } from '../types';

interface Props {
  product: Product;
  onAddToCart: (product: Product, options: any, price: number) => void;
  onBack: () => void;
  isDarkMode: boolean;
}

const WeaponCustomizer: React.FC<Props> = ({ product, onAddToCart, onBack, isDarkMode }) => {
  const [color, setColor] = useState<'Black' | 'Gold' | 'Camo'>('Black');
  const [hasSilencer, setHasSilencer] = useState(false);
  const [hasExtendedMag, setHasExtendedMag] = useState(false);
  const [hasScope, setHasScope] = useState(false);

  // Pricing Logic
  const basePrice = product.salePrice || product.price;
  const silencerPrice = hasSilencer ? 250 : 0;
  const magPrice = hasExtendedMag ? 80 : 0;
  const scopePrice = hasScope ? 150 : 0;
  const colorPrice = color === 'Gold' ? 500 : color === 'Camo' ? 150 : 0;
  const totalPrice = basePrice + silencerPrice + magPrice + colorPrice + scopePrice;

  // Visual Properties based on state
  const getFillColor = () => {
    switch (color) {
      case 'Gold': return 'url(#goldGradient)';
      case 'Camo': return 'url(#camoPattern)';
      default: return '#1a1a1a'; // Black
    }
  };

  const getAccentColor = () => {
    if (color === 'Gold') return '#ffffff';
    return '#333333';
  };

  const panelBg = isDarkMode ? 'bg-black/40' : 'bg-white shadow-xl border border-gray-200';
  const headingColor = isDarkMode ? 'text-white' : 'text-black';
  const textColor = isDarkMode ? 'text-gray-400' : 'text-gray-600';

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in">
       <button onClick={onBack} className="text-[#D4AF37] font-black text-[10px] uppercase mb-8 flex items-center tracking-widest hover:text-red-500 transition-colors">
        <i className="fas fa-arrow-left mr-2"></i> ABORT CUSTOMIZATION
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Controls */}
        <div className={`lg:col-span-4 space-y-8 ${panelBg} p-8`}>
            <div className="border-b border-gray-700/20 pb-4">
                <h2 className={`text-3xl font-black italic ${headingColor} uppercase tracking-tighter`}>TACTICAL WORKBENCH</h2>
                <p className="text-[#D4AF37] text-xs font-bold uppercase tracking-widest">Modifying: {product.name}</p>
            </div>

            {/* Color Selection */}
            <div className="space-y-4">
                <h3 className="text-xs font-black text-gray-500 uppercase tracking-[0.2em] flex items-center"><i className="fas fa-palette mr-2"></i> Finish / Coating</h3>
                <div className="grid grid-cols-3 gap-2">
                    {['Black', 'Gold', 'Camo'].map((c) => (
                        <button 
                            key={c}
                            onClick={() => setColor(c as any)}
                            className={`p-3 text-[10px] font-black uppercase border transition-all ${color === c ? 'border-[#D4AF37] bg-[#D4AF37]/10 text-[#D4AF37]' : 'border-gray-700 text-gray-500 hover:border-gray-500'}`}
                        >
                            {c}
                        </button>
                    ))}
                </div>
            </div>

            {/* Attachments */}
            <div className="space-y-4">
                <h3 className="text-xs font-black text-gray-500 uppercase tracking-[0.2em] flex items-center"><i className="fas fa-plus mr-2"></i> Attachments</h3>
                
                <button 
                    onClick={() => setHasSilencer(!hasSilencer)}
                    className={`w-full p-4 flex justify-between items-center border transition-all ${hasSilencer ? 'border-[#D4AF37] bg-[#D4AF37]/10' : 'border-gray-700 hover:bg-gray-800'}`}
                >
                    <div className="text-left">
                        <div className={`text-xs font-black uppercase ${hasSilencer ? 'text-[#D4AF37]' : 'text-gray-500'}`}>Suppressor (Silencer)</div>
                        <div className="text-[9px] text-gray-500">Reduces acoustic signature.</div>
                    </div>
                    <div className="text-[#D4AF37] font-bold text-xs">+$250</div>
                </button>

                <button 
                    onClick={() => setHasExtendedMag(!hasExtendedMag)}
                    className={`w-full p-4 flex justify-between items-center border transition-all ${hasExtendedMag ? 'border-[#D4AF37] bg-[#D4AF37]/10' : 'border-gray-700 hover:bg-gray-800'}`}
                >
                     <div className="text-left">
                        <div className={`text-xs font-black uppercase ${hasExtendedMag ? 'text-[#D4AF37]' : 'text-gray-500'}`}>Extended Mag</div>
                        <div className="text-[9px] text-gray-500">+12 Round Capacity.</div>
                    </div>
                    <div className="text-[#D4AF37] font-bold text-xs">+$80</div>
                </button>

                <button 
                    onClick={() => setHasScope(!hasScope)}
                    className={`w-full p-4 flex justify-between items-center border transition-all ${hasScope ? 'border-[#D4AF37] bg-[#D4AF37]/10' : 'border-gray-700 hover:bg-gray-800'}`}
                >
                     <div className="text-left">
                        <div className={`text-xs font-black uppercase ${hasScope ? 'text-[#D4AF37]' : 'text-gray-500'}`}>Reflex Optic</div>
                        <div className="text-[9px] text-gray-500">Improved target acquisition.</div>
                    </div>
                    <div className="text-[#D4AF37] font-bold text-xs">+$150</div>
                </button>
            </div>

            <div className="pt-6 border-t border-gray-700/20">
                 <div className="flex justify-between items-end mb-4">
                     <span className={`text-xs font-bold uppercase ${textColor}`}>Total Build Cost</span>
                     <span className="text-3xl font-black italic gold-gradient">${totalPrice.toLocaleString()}</span>
                 </div>
                 <button 
                    onClick={() => onAddToCart(product, { color, hasSilencer, hasExtendedMag, hasScope }, totalPrice)}
                    className="w-full bg-[#D4AF37] text-black font-black py-4 uppercase text-sm tracking-[0.2em] hover:brightness-110 flex items-center justify-center gap-3"
                >
                    <i className="fas fa-check-circle"></i> CONFIRM BUILD
                </button>
            </div>

        </div>

        {/* Right: SVG Visualizer */}
        <div className="lg:col-span-8 flex flex-col items-center justify-start min-h-[500px] relative space-y-8">
            <div className={`w-full ${isDarkMode ? 'bg-[#111]' : 'bg-gray-100'} border border-[#D4AF37]/20 relative overflow-hidden p-10 flex flex-col items-center`}>
                 <div className="absolute inset-0 opacity-10 pointer-events-none" style={{backgroundImage: 'radial-gradient(#D4AF37 1px, transparent 1px)', backgroundSize: '20px 20px'}}></div>
            
                {/* Animated SVG Handgun */}
                <div className="relative z-10 w-full max-w-3xl transform transition-all duration-500 mb-8">
                    <svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto drop-shadow-2xl">
                        <defs>
                            <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#bf953f" />
                                <stop offset="50%" stopColor="#fcf6ba" />
                                <stop offset="100%" stopColor="#aa771c" />
                            </linearGradient>
                            <pattern id="camoPattern" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
                                <rect width="100" height="100" fill="#4b5320"/>
                                <circle cx="20" cy="20" r="15" fill="#3f3828"/>
                                <circle cx="80" cy="80" r="20" fill="#2d3023"/>
                                <path d="M0 50 Q 50 100 100 50" stroke="#1a1a1a" strokeWidth="5" fill="none"/>
                            </pattern>
                        </defs>

                        {/* Silencer (Conditional) */}
                        <g 
                            transform={`translate(${hasSilencer ? 0 : 50}, 0)`} 
                            opacity={hasSilencer ? 1 : 0} 
                            className="transition-all duration-500"
                        >
                            <rect x="50" y="115" width="200" height="45" rx="5" fill="#111" stroke="#333" strokeWidth="2" />
                            {/* Silencer texture */}
                            <line x1="70" y1="115" x2="70" y2="160" stroke="#333" strokeWidth="2" />
                            <line x1="90" y1="115" x2="90" y2="160" stroke="#333" strokeWidth="2" />
                            <line x1="110" y1="115" x2="110" y2="160" stroke="#333" strokeWidth="2" />
                            <line x1="130" y1="115" x2="130" y2="160" stroke="#333" strokeWidth="2" />
                            <line x1="150" y1="115" x2="150" y2="160" stroke="#333" strokeWidth="2" />
                        </g>

                        {/* Main Gun Body Group */}
                        <g transform="translate(260, 100)">
                            {/* Slide (Top Part) */}
                            <path 
                                d="M0 10 L380 10 L380 90 L0 90 Z" 
                                fill={getFillColor()} 
                                stroke="#333" 
                                strokeWidth="2"
                            />

                            {/* Scope (Conditional) */}
                            <g opacity={hasScope ? 1 : 0} className="transition-opacity duration-300">
                                {/* Mounts */}
                                <rect x="100" y="-10" width="20" height="20" fill="#111" />
                                <rect x="250" y="-10" width="20" height="20" fill="#111" />
                                {/* Optic Body */}
                                <rect x="50" y="-35" width="280" height="25" rx="2" fill="#222" stroke="#444" />
                                {/* Lenses */}
                                <rect x="40" y="-40" width="10" height="35" fill="#111" />
                                <rect x="330" y="-40" width="10" height="35" fill="#111" />
                                {/* Lens Reflection */}
                                <circle cx="335" cy="-22" r="3" fill="#3b82f6" opacity="0.6" />
                            </g>

                            {/* Grip / Frame */}
                            <path 
                                d="M80 90 L340 90 L360 250 L250 250 L230 160 L120 160 L100 250 L50 230 L80 90 Z" 
                                fill="#222" 
                                stroke="#333" 
                                strokeWidth="2"
                            />
                            {/* Grip Panel Customization */}
                            <path 
                                d="M100 160 L230 160 L245 240 L110 240 Z"
                                fill={getFillColor()}
                                stroke="#000"
                                strokeWidth="1"
                                opacity="0.8"
                            />

                            {/* Trigger Guard */}
                            <path d="M220 160 Q 240 200 270 160" fill="none" stroke="#444" strokeWidth="5" />
                            {/* Trigger */}
                            <path d="M240 160 L245 180" stroke="#000" strokeWidth="8" />

                            {/* Sights (Hide if scope is on) */}
                            <g opacity={hasScope ? 0 : 1}>
                                <rect x="10" y="0" width="10" height="10" fill="#000" />
                                <rect x="360" y="0" width="10" height="10" fill="#000" />
                            </g>

                            {/* Slide Serrations */}
                            <g stroke={getAccentColor()} strokeWidth="2">
                                <line x1="300" y1="20" x2="300" y2="80" />
                                <line x1="315" y1="20" x2="315" y2="80" />
                                <line x1="330" y1="20" x2="330" y2="80" />
                                <line x1="345" y1="20" x2="345" y2="80" />
                            </g>

                            {/* Extended Mag (Conditional) */}
                            <g 
                                transform={`translate(100, ${hasExtendedMag ? 240 : 200})`} 
                                className="transition-all duration-500"
                            >
                                <rect x="0" y="0" width="140" height={hasExtendedMag ? "120" : "50"} fill="#111" stroke="#333" strokeWidth="2" />
                                {hasExtendedMag && (
                                    <rect x="10" y="80" width="120" height="10" fill="#D4AF37" opacity="0.5" />
                                )}
                            </g>
                        </g>
                    </svg>

                    {/* Annotations */}
                    <div className="absolute top-4 right-4 text-right space-y-1 pointer-events-none">
                        {hasSilencer && <div className="text-[10px] font-black text-[#D4AF37] uppercase bg-black/80 px-2 py-1">SUPPRESSOR ATTACHED</div>}
                        {hasExtendedMag && <div className="text-[10px] font-black text-[#D4AF37] uppercase bg-black/80 px-2 py-1">EXT. MAG (+12 RDS)</div>}
                        {hasScope && <div className="text-[10px] font-black text-[#D4AF37] uppercase bg-black/80 px-2 py-1">REFLEX OPTIC</div>}
                        {color !== 'Black' && <div className="text-[10px] font-black text-[#D4AF37] uppercase bg-black/80 px-2 py-1">CUSTOM FINISH: {color}</div>}
                    </div>
                </div>

                {/* Crypto Payment Section - Bottom of visualizer */}
                <div className={`w-full max-w-sm border-t border-[#D4AF37]/30 pt-8 text-center`}>
                    <div className="bg-white p-2 inline-block mb-4">
                        {/* Generates a QR code for the specific wallet address */}
                        <img 
                            src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh" 
                            alt="Wallet QR" 
                            className="w-32 h-32" 
                        />
                    </div>
                    <div className="space-y-2">
                         <p className={`${textColor} font-bold text-xs uppercase tracking-widest`}>wallet address bellow it</p>
                         <div className="bg-black/80 p-3 rounded border border-[#D4AF37]/50 relative group cursor-pointer" onClick={() => navigator.clipboard.writeText('bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh')}>
                            <code className="text-[#D4AF37] font-mono text-[10px] break-all select-all">bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh</code>
                            <div className="absolute inset-0 flex items-center justify-center bg-black/90 opacity-0 group-hover:opacity-100 transition-opacity text-white text-[8px] font-black uppercase">Click to Copy</div>
                         </div>
                         <p className={`${textColor} text-[9px] uppercase`}>&lt;-- Wallet address</p>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default WeaponCustomizer;