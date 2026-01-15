import React, { useState, useEffect, useRef } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Sidebar from './components/Sidebar';
import WeaponCustomizer from './components/WeaponCustomizer';
import { Page, Product, SortOption, CartItem } from './types';
import { PRODUCTS, CATEGORIES } from './constants';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.Home);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('All Products');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCartDrawer, setShowCartDrawer] = useState(false);
  
  // Theme State (Default to false = Light Mode as requested)
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // Filtering & Sorting State
  const [sortBy, setSortBy] = useState<SortOption>('NAME');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);
  const [minRating, setMinRating] = useState<number>(0);
  const [filterTags, setFilterTags] = useState<string[]>([]);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  // Pagination State
  const [productPage, setProductPage] = useState(1);
  const ITEMS_PER_PAGE = 16;
  
  const shopRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        document.body.classList.remove('light-mode');
    } else {
        document.body.classList.add('light-mode');
        document.body.classList.remove('dark-mode');
    }
  }, [isDarkMode]);

  useEffect(() => {
    setProductPage(1);
  }, [activeCategory, priceRange, minRating, filterTags, sortBy]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const subtotal = cart.reduce((acc, item) => acc + (item.finalPrice || item.salePrice || item.price), 0);

  const scrollToShop = () => {
    if (currentPage !== Page.Home) {
      setCurrentPage(Page.Home);
      setTimeout(() => shopRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    } else {
      shopRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleAddToCart = (product: Product, options?: any, finalPrice?: number) => {
    const newItem: CartItem = {
        ...product,
        quantity: 1,
        selectedOptions: options,
        finalPrice: finalPrice
    };
    setCart([...cart, newItem]);
    setSelectedProduct(null);
    setIsCustomizing(false);
    setShowCartDrawer(true);
  };

  const handleBuyNow = (product: Product) => {
      handleAddToCart(product);
      setShowCartDrawer(false);
      setCurrentPage(Page.Checkout);
      window.scrollTo(0,0);
  };

  const handleCategoryClick = (category: string) => {
      setActiveCategory(category);
      setCurrentPage(Page.Shop);
      window.scrollTo(0,0);
  };

  const renderStars = (rating: number, size: string = "text-[10px]") => (
    <div className={`flex items-center gap-0.5 text-[#D4AF37] ${size}`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <i key={i} className={`fas fa-star ${i < Math.floor(rating) ? 'opacity-100' : 'opacity-20'}`}></i>
      ))}
      <span className="ml-2 text-gray-500 font-bold uppercase tracking-tighter text-[9px]">{rating.toFixed(1)} / 5.0</span>
    </div>
  );

  const getFilteredProducts = () => {
    let result = PRODUCTS;

    if (activeCategory !== 'All Products') {
        if (activeCategory === 'Firearms') {
            result = result.filter(p => p.category === 'Firearms' || p.category === 'Hand Gun');
        } else {
            result = result.filter(p => p.category === activeCategory);
        }
    }
    
    result = result.filter(p => {
        const pPrice = p.salePrice || p.price;
        return pPrice >= priceRange[0] && pPrice <= priceRange[1];
    });

    if (minRating > 0) {
        result = result.filter(p => p.rating >= minRating);
    }

    if (filterTags.length > 0) {
        result = result.filter(p => filterTags.includes(p.tag || ''));
    }

    result.sort((a, b) => {
        const priceA = a.salePrice || a.price;
        const priceB = b.salePrice || b.price;
        switch (sortBy) {
            case 'PRICE_ASC': return priceA - priceB;
            case 'PRICE_DESC': return priceB - priceA;
            case 'RATING': return b.rating - a.rating;
            default: return a.name.localeCompare(b.name);
        }
    });

    return result;
  };

  const getCategoryCount = (category: string) => {
    if (category === 'All Products') return PRODUCTS.length;
    if (category === 'Firearms') return PRODUCTS.filter(p => p.category === 'Firearms' || p.category === 'Hand Gun').length;
    return PRODUCTS.filter(p => p.category === category).length;
  };

  const handleConfirmPayment = () => {
    window.open('https://www.bitpay.com/buy-crypto', '_blank');
  };

  const textPrimary = isDarkMode ? 'text-white' : 'text-black';
  const textSecondary = 'text-gray-500';
  const bgPanel = isDarkMode ? 'bg-[#0a0a0a]/80 backdrop-blur-md border border-white/5' : 'bg-white shadow-xl border border-gray-200';
  const inputBg = isDarkMode ? 'bg-black/50 border-gray-800' : 'bg-gray-50 border-gray-300';
  const heroOverlay = isDarkMode ? 'bg-black/80' : 'bg-white/40';

  const renderContent = () => {
    if (selectedProduct) {
      if (isCustomizing) {
        return (
            <WeaponCustomizer 
                product={selectedProduct} 
                onAddToCart={handleAddToCart}
                onBack={() => { setIsCustomizing(false); setSelectedProduct(null); }} 
                isDarkMode={isDarkMode}
            />
        );
      }

      return (
        <div className="max-w-7xl mx-auto px-4 py-12 animate-fade-in pb-32">
          <button onClick={() => setSelectedProduct(null)} className="text-[#D4AF37] font-black text-[10px] uppercase mb-12 flex items-center tracking-widest hover:text-red-500 transition-colors">
            <i className="fas fa-arrow-left mr-2"></i> RETURN TO ARMORY
          </button>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-20">
            <div className={`hud-border ${bgPanel} p-10 flex items-center justify-center relative overflow-hidden group min-h-[500px]`}>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#D4AF37]/15 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
              <img src={selectedProduct.image} className="max-w-full h-auto object-contain drop-shadow-[0_25px_50px_rgba(0,0,0,0.8)] relative z-10 scale-95 group-hover:scale-100 transition-transform duration-700" alt={selectedProduct.name} />
              <div className="absolute bottom-4 left-4 text-[8px] text-[#D4AF37] font-mono tracking-widest opacity-30">SCAN_MODEL_REF_ID: {selectedProduct.id}</div>
            </div>
            <div className="space-y-10">
              <div className="space-y-4">
                <span className="text-[#D4AF37] text-[10px] font-black uppercase tracking-[0.4em] px-3 py-1 bg-[#D4AF37]/10 border border-[#D4AF37]/40 inline-block">{selectedProduct.tag || 'ELITE STATUS'}</span>
                <h2 className={`text-5xl md:text-7xl font-black italic gold-gradient leading-[0.85] tracking-tighter uppercase`}>{selectedProduct.name}</h2>
                <div className="flex items-center gap-8 pt-2">
                   <div className={`text-4xl font-black ${textPrimary} italic`}>${(selectedProduct.salePrice || selectedProduct.price).toLocaleString()}</div>
                   {renderStars(selectedProduct.rating, "text-sm")}
                </div>
              </div>
              
              <div className="space-y-4 pt-4 border-t border-white/5">
                <h4 className={`${textPrimary} text-[11px] font-black uppercase tracking-[0.3em] flex items-center`}>
                  <span className="w-2 h-2 bg-[#D4AF37] mr-3"></span> TECHNICAL SPECIFICATIONS
                </h4>
                <p className={`${textSecondary} text-sm leading-relaxed font-medium whitespace-pre-line tracking-wide opacity-90`}>
                  {selectedProduct.description}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-6">
                <button 
                  onClick={() => handleBuyNow(selectedProduct)} 
                  className="flex-grow hud-border bg-[#D4AF37] text-black font-black py-6 uppercase text-[11px] tracking-[0.2em] hover:brightness-125 transition-all shadow-[0_0_20px_rgba(212,175,55,0.2)]"
                >
                  ACQUIRE IMMEDIATELY
                </button>
                 <button 
                  onClick={() => handleAddToCart(selectedProduct)} 
                  className={`flex-grow hud-border border-[#D4AF37] ${textPrimary} font-black py-6 uppercase text-[11px] tracking-[0.2em] hover:bg-[#D4AF37]/10 transition-all`}
                >
                  STAGING AREA (ADD TO CART)
                </button>
              </div>
            </div>
          </div>

          <div className="max-w-4xl mx-auto border-t border-white/5 pt-20">
             <h3 className={`text-3xl font-black italic ${textPrimary} uppercase tracking-tighter mb-12`}><span className="gold-gradient">COMBAT REPORTS</span> // FIELD FEEDBACK</h3>
             <div className="space-y-8">
                {selectedProduct.reviews?.map((review, i) => (
                    <div key={i} className={`${isDarkMode ? 'bg-white/5' : 'bg-gray-50'} p-8 border-l-4 border-[#D4AF37] hud-border`}>
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-gradient-to-br from-[#D4AF37] to-[#8a6d19] rounded-sm flex items-center justify-center text-black font-black text-sm rotate-3">
                                    {review.user.substring(0,2).toUpperCase()}
                                </div>
                                <div>
                                    <p className={`${textPrimary} text-[11px] font-black uppercase tracking-widest`}>{review.user}</p>
                                    <p className="text-gray-500 text-[10px] font-mono opacity-50">{review.date} {review.verified && <span className="text-[#D4AF37] ml-2 tracking-widest font-black">[VERIFIED_OPERATOR]</span>}</p>
                                </div>
                            </div>
                            {renderStars(review.rating)}
                        </div>
                        <p className={`${textSecondary} text-sm italic leading-relaxed font-medium mb-4`}>"{review.comment}"</p>
                        {review.image && (
                          <div className="mt-4 border border-[#D4AF37]/30 p-1 inline-block bg-black/50">
                             <img src={review.image} alt="Review attachment" className="h-32 w-auto object-cover opacity-90 hover:opacity-100 transition-opacity" />
                          </div>
                        )}
                    </div>
                ))}
                {(!selectedProduct.reviews || selectedProduct.reviews.length === 0) && (
                    <div className="text-center py-20 border border-dashed border-white/10 opacity-30">
                        <i className="fas fa-file-invoice text-4xl mb-4"></i>
                        <p className="text-sm font-black uppercase tracking-[0.3em]">No operational logs available for this unit.</p>
                    </div>
                )}
             </div>
          </div>
        </div>
      );
    }

    switch (currentPage) {
      case Page.Home:
      case Page.Shop:
        const featured = PRODUCTS.slice(0, 10);
        const filteredProducts = getFilteredProducts();
        const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
        const displayedProducts = filteredProducts.slice((productPage - 1) * ITEMS_PER_PAGE, productPage * ITEMS_PER_PAGE);
        
        return (
          <div className="space-y-0">
            {currentPage === Page.Home && (
              <div className="min-h-screen w-full flex flex-col items-center justify-center relative overflow-hidden bg-black">
                <div className="absolute inset-0 z-0">
                  <div className={`absolute inset-0 ${heroOverlay} z-10`}></div>
                  <img src="https://images.unsplash.com/photo-1595590424283-b8f17842773f?auto=format&fit=crop&q=80&w=2000" className="w-full h-full object-cover grayscale opacity-60 scale-110 animate-pulse duration-[10s]" alt="hero" />
                </div>
                <div className="relative z-20 text-center px-4 max-w-6xl space-y-4">
                   <div className="text-[#D4AF37] font-black tracking-[1em] text-[10px] uppercase mb-4 opacity-70 animate-pulse">ESTABLISHED // MMXIX</div>
                  <h1 className="text-[14vw] md:text-[14rem] font-black italic gold-gradient leading-[0.75] tracking-tighter uppercase drop-shadow-[0_0_60px_rgba(212,175,55,0.4)] glitch-text">
                    O.G <span className={isDarkMode ? "text-white" : "text-black"}>BULLETS</span>
                  </h1>
                  <p className="text-xs md:text-lg text-[#D4AF37] font-black uppercase tracking-[0.6em] pt-8 inline-block px-8 py-3 border-y border-[#D4AF37]/20 backdrop-blur-sm">
                    High-End Tactical Ordnance // Custom Precision
                  </p>
                  <div className="flex flex-col md:flex-row gap-6 justify-center pt-16">
                    <button onClick={scrollToShop} className="hud-border bg-[#D4AF37] text-black font-black px-16 py-6 uppercase tracking-[0.3em] text-xs hover:brightness-125 transition-all shadow-xl">ENTER ARMORY</button>
                    <button onClick={() => setCurrentPage(Page.HowToPay)} className="hud-border border-[#D4AF37] text-[#D4AF37] bg-black/40 font-black px-16 py-6 uppercase tracking-[0.3em] text-xs hover:bg-[#D4AF37]/10 transition-all backdrop-blur">PAYMENT PROTOCOLS</button>
                  </div>
                </div>
                <div className="absolute bottom-10 left-10 hidden lg:block">
                    <div className="space-y-2 border-l border-[#D4AF37]/30 pl-4">
                        <p className="text-[9px] font-mono text-[#D4AF37] opacity-60 uppercase">LAT: 27.0540° N</p>
                        <p className="text-[9px] font-mono text-[#D4AF37] opacity-60 uppercase">LONG: 82.2429° W</p>
                        <p className="text-[9px] font-mono text-[#D4AF37] opacity-60 uppercase">STATUS: FULL_OPERATIONAL</p>
                    </div>
                </div>
              </div>
            )}

            <div ref={shopRef} className="max-w-[1600px] mx-auto px-4 py-20 scroll-mt-20 cyber-grid">
              {currentPage === Page.Home && (
                <div className="mb-24 space-y-10">
                  {/* Updated About Us Section */}
                  <div className={`mb-32 border-b border-[#D4AF37]/20 pb-20 text-center max-w-5xl mx-auto space-y-8 animate-fade-in`}>
                        <h2 className="text-5xl md:text-7xl font-black italic gold-gradient uppercase tracking-tighter">ABOUT O.G BULLETS</h2>
                        <div className="w-24 h-1 bg-[#D4AF37] mx-auto"></div>
                        <p className={`${textPrimary} text-lg md:text-2xl font-bold uppercase leading-tight tracking-wide max-w-4xl mx-auto opacity-90 italic`}>
                            Precision. Performance. Originality. At OGBulletGuns, we believe the right gear defines the experience. We specialize in elite customization, from premium gold plating to bespoke finishes that transform standard hardware into one-of-a-kind masterpieces.
                        </p>
                  </div>

                  <div className="border-b border-white/10 pb-6 flex justify-between items-end">
                    <div>
                        <h2 className="text-4xl md:text-5xl font-black italic gold-gradient uppercase tracking-tighter leading-none">ELITE SELECTION //</h2>
                        <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.3em] mt-2">Available for immediate Stage 1 deployment</p>
                    </div>
                    <div className="text-[10px] font-mono text-[#D4AF37] opacity-50 hidden md:block uppercase">REF: OG_TIER_1_ASSETS</div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                    {featured.map(p => (
                      <div key={`featured-${p.id}`} className={`group hud-border ${bgPanel} p-6 flex flex-col h-full cursor-pointer hover:translate-y-[-5px] transition-all`} onClick={() => setSelectedProduct(p)}>
                        <div className="aspect-square flex items-center justify-center p-4 mb-6 relative overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                          <img src={p.image} className="max-w-full max-h-full object-contain group-hover:scale-110 transition-transform duration-700" alt={p.name} />
                          <div className="absolute top-0 left-0 bg-[#D4AF37] text-black text-[9px] font-black px-3 py-1 uppercase italic tracking-widest">PREMIUM</div>
                        </div>
                        <h4 className={`text-[12px] font-black ${textPrimary} uppercase italic mb-1 line-clamp-1 tracking-tight`}>{p.name}</h4>
                        <p className="text-[#D4AF37] font-black text-sm mb-6">${(p.salePrice || p.price).toLocaleString()}</p>
                        <div className="mt-auto">
                           <button onClick={(e) => {e.stopPropagation(); handleBuyNow(p);}} className="w-full bg-[#D4AF37] text-black text-[10px] font-black py-3 uppercase tracking-[0.2em] hover:brightness-125 transition-all">ACQUIRE</button>
                        </div>
                      </div>
                    ))}
                  </div>

                   <div className="flex justify-center pt-20">
                        <button 
                            onClick={() => { setCurrentPage(Page.Shop); window.scrollTo(0,0); }}
                            className="hud-border bg-white/5 text-[#D4AF37] font-black px-16 py-5 uppercase tracking-[0.3em] text-xs hover:bg-[#D4AF37] hover:text-black transition-all flex items-center gap-4"
                        >
                            ACCESS FULL ARSENAL <i className="fas fa-arrow-right"></i>
                        </button>
                    </div>

                    {/* The Gold Standard Section - Enhanced Visuals */}
                    <div className="mt-40 pt-20 border-t border-white/5 relative overflow-hidden">
                        <div className="absolute top-40 right-[-100px] text-[#D4AF37]/5 text-[20rem] rotate-12 pointer-events-none"><i className="fas fa-crosshairs"></i></div>
                        
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-32 items-center">
                             <div className="space-y-12">
                                 <div className="space-y-6">
                                    <h4 className="text-[#D4AF37] font-black text-xs uppercase tracking-[0.5em] mb-4 flex items-center gap-4">
                                        <span className="w-12 h-[1px] bg-[#D4AF37]"></span> CRAFTSMANSHIP WITHOUT EQUAL
                                    </h4>
                                    <h2 className={`text-6xl md:text-8xl font-black italic ${textPrimary} uppercase tracking-tighter leading-[0.8] drop-shadow-2xl`}>
                                        THE <span className="gold-gradient">GOLD</span> STANDARD <br/>
                                        MODIFICATION
                                    </h2>
                                 </div>
                                 
                                 <p className={`${textPrimary} text-lg font-bold uppercase leading-relaxed tracking-wide opacity-80 italic`}>
                                     The right gear defines the mission. At OGBulletGuns, we focus on extreme-tier personalization. From 24K gold plating to surgical-grade custom engravings, we transform weaponry into artifacts of power.
                                 </p>

                                 <div className="flex items-center gap-6 pt-6">
                                     <div className="w-20 h-20 rounded-sm overflow-hidden border border-[#D4AF37]/50 bg-gray-800 rotate-2 group cursor-crosshair">
                                         <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200" className="w-full h-full object-cover grayscale brightness-75 hover:grayscale-0 transition-all duration-700" alt="Founder" />
                                     </div>
                                     <div className="space-y-1">
                                         <h5 className={`${textPrimary} font-black text-xl italic uppercase tracking-tighter`}>J. "GHOST" REYNOLDS</h5>
                                         <p className="text-[#D4AF37] text-[10px] font-black uppercase tracking-[0.4em]">EX-MARINE // FOUNDER</p>
                                     </div>
                                 </div>
                             </div>

                             <div className="space-y-12 bg-white/5 p-10 hud-border backdrop-blur-sm">
                                 <div className="flex gap-6 items-start">
                                     <span className="text-7xl font-black gold-gradient leading-none">01</span>
                                     <div className="space-y-4">
                                        <h4 className="text-[#D4AF37] font-black text-sm uppercase tracking-widest">TACTICAL INTEGRITY</h4>
                                        <p className={`${textPrimary} text-sm font-bold leading-relaxed uppercase opacity-70`}>
                                            We strip away the factory standard and rebuild for performance. Every custom piece is stress-tested, hand-polished, and certified for combat readiness. No compromises.
                                        </p>
                                     </div>
                                 </div>
                                 
                                 <div className="grid grid-cols-3 gap-6 pt-4">
                                     <div className={`p-6 border border-white/5 bg-black/40 flex flex-col items-center justify-center aspect-square group hover:border-[#D4AF37] transition-all`}>
                                         <i className="fas fa-certificate text-3xl text-[#D4AF37] mb-3 group-hover:scale-110 transition-transform"></i>
                                         <span className={`${textPrimary} text-[10px] font-black uppercase text-center tracking-widest`}>CERTIFIED</span>
                                     </div>
                                     <div className={`p-6 border border-white/5 bg-black/40 flex flex-col items-center justify-center aspect-square group hover:border-[#D4AF37] transition-all`}>
                                         <i className="fas fa-shipping-fast text-3xl text-[#D4AF37] mb-3 group-hover:scale-110 transition-transform"></i>
                                         <span className={`${textPrimary} text-[10px] font-black uppercase text-center tracking-widest`}>GLOBAL</span>
                                     </div>
                                     <div className={`p-6 border border-white/5 bg-black/40 flex flex-col items-center justify-center aspect-square group hover:border-[#D4AF37] transition-all`}>
                                         <i className="fas fa-shield-alt text-3xl text-[#D4AF37] mb-3 group-hover:scale-110 transition-transform"></i>
                                         <span className={`${textPrimary} text-[10px] font-black uppercase text-center tracking-widest`}>SECURE</span>
                                     </div>
                                 </div>
                             </div>
                        </div>
                    </div>

                    {/* Store Categories Grid Section - Enhanced */}
                    <div className="mt-40 relative">
                        <div className="text-center mb-20">
                            <p className="text-[#D4AF37] font-black text-sm uppercase tracking-[0.6em] mb-4">LOGISTICS NETWORK</p>
                            <h2 className={`text-6xl md:text-8xl font-black italic ${textPrimary} uppercase tracking-tighter leading-none`}>ASSET CATEGORIES</h2>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-auto lg:h-[700px]">
                            <div 
                                onClick={() => handleCategoryClick('Gold Plated')}
                                className="relative group overflow-hidden h-full min-h-[450px] lg:min-h-0 cursor-pointer hud-border shadow-2xl"
                            >
                                <div className="absolute inset-0 bg-black/60 group-hover:bg-black/30 transition-all duration-700 z-10"></div>
                                <img 
                                    src="https://goldgunshtx.com/cdn/shop/files/Romeo_2.jpg?v=1708221157&width=1946" 
                                    alt="Gold Plated" 
                                    className="w-full h-full object-cover transform scale-105 group-hover:scale-110 transition-transform duration-1000" 
                                />
                                <div className="absolute bottom-12 left-12 z-20">
                                    <div className="text-[#D4AF37] text-xs font-black tracking-[0.4em] mb-4 opacity-70">PREMIUM TIER</div>
                                    <h3 className="text-white text-6xl font-black italic uppercase tracking-tighter mb-4 drop-shadow-[0_4px_10px_rgba(0,0,0,0.8)]">GOLD PLATED</h3>
                                    <div className="text-[#D4AF37] font-black uppercase tracking-[0.3em] text-[11px] opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-500 flex items-center gap-3">
                                        VIEW COLLECTION <i className="fas fa-arrow-right"></i>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-8 h-full">
                                <div 
                                    onClick={() => handleCategoryClick('Firearms')} 
                                    className="relative group overflow-hidden cursor-pointer hud-border"
                                >
                                    <div className="absolute inset-0 bg-black/60 group-hover:bg-black/30 transition-all duration-700 z-10"></div>
                                    <img 
                                        src="https://glizzybullets.com/wp-content/uploads/2020/03/download-40-600x450.jpg" 
                                        alt="Firearms" 
                                        className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" 
                                    />
                                    <div className="absolute bottom-8 left-8 z-20">
                                        <h3 className="text-white text-3xl font-black italic uppercase tracking-tighter mb-2 drop-shadow-lg">FIREARMS</h3>
                                        <div className="text-[#D4AF37] font-black uppercase tracking-[0.2em] text-[10px] opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                                            EXPLORE <i className="fas fa-chevron-right ml-2"></i>
                                        </div>
                                    </div>
                                </div>

                                <div 
                                    onClick={() => handleCategoryClick('Ak 47')} 
                                    className="relative group overflow-hidden cursor-pointer hud-border"
                                >
                                    <div className="absolute inset-0 bg-black/60 group-hover:bg-black/30 transition-all duration-700 z-10"></div>
                                    <img 
                                        src="https://www.19fortyfive.com/wp-content/uploads/2021/12/AK-47-1.jpg" 
                                        alt="Ak 47" 
                                        className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" 
                                    />
                                    <div className="absolute bottom-8 left-8 z-20">
                                        <h3 className="text-white text-3xl font-black italic uppercase tracking-tighter mb-2 drop-shadow-lg">AK 47 SERIES</h3>
                                         <div className="text-[#D4AF37] font-black uppercase tracking-[0.2em] text-[10px] opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                                            EXPLORE <i className="fas fa-chevron-right ml-2"></i>
                                        </div>
                                    </div>
                                </div>

                                <div 
                                    onClick={() => handleCategoryClick('Armalite and Riffle')} 
                                    className="relative group overflow-hidden cursor-pointer hud-border"
                                >
                                    <div className="absolute inset-0 bg-black/60 group-hover:bg-black/30 transition-all duration-700 z-10"></div>
                                    <img 
                                        src="https://sporting-systems.com/wp-content/uploads/home-custom-ar15-darker.jpg" 
                                        alt="Armalite and Riffle" 
                                        className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" 
                                    />
                                    <div className="absolute bottom-8 left-8 z-20">
                                        <h3 className="text-white text-3xl font-black italic uppercase tracking-tighter mb-2 drop-shadow-lg">RIFLE DIVISION</h3>
                                         <div className="text-[#D4AF37] font-black uppercase tracking-[0.2em] text-[10px] opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                                            EXPLORE <i className="fas fa-chevron-right ml-2"></i>
                                        </div>
                                    </div>
                                </div>

                                <div 
                                    onClick={() => handleCategoryClick('Machine Guns')} 
                                    className="relative group overflow-hidden cursor-pointer hud-border"
                                >
                                    <div className="absolute inset-0 bg-black/60 group-hover:bg-black/30 transition-all duration-700 z-10"></div>
                                    <img 
                                        src="https://glizzybullets.com/wp-content/uploads/2020/05/701450i_ts-600x450.jpg" 
                                        alt="Machine Guns" 
                                        className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" 
                                    />
                                    <div className="absolute bottom-8 left-8 z-20">
                                        <h3 className="text-white text-3xl font-black italic uppercase tracking-tighter mb-2 drop-shadow-lg">MACHINE GUNS</h3>
                                         <div className="text-[#D4AF37] font-black uppercase tracking-[0.2em] text-[10px] opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                                            EXPLORE <i className="fas fa-chevron-right ml-2"></i>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* What We Offer Section - Enhanced */}
                    <div className="mt-40 pt-20 border-t border-white/5">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
                            <div className={`hud-border p-4 relative group h-full min-h-[600px] ${bgPanel} shadow-2xl overflow-hidden`}>
                                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/0 transition-all duration-700"></div>
                                <img 
                                    src="https://gunslinger.themerex.net/wp-content/uploads/elementor/thumbs/image4-copyright-qggvxc8jsq3fzi5fm1h16cvo66tr33p4t4c2111wtq.jpg" 
                                    alt="Customization" 
                                    className="w-full h-full object-cover grayscale brightness-75 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-1000" 
                                />
                                <div className="absolute -bottom-10 -right-10 text-white/5 text-[15rem] font-black italic pointer-events-none tracking-tighter">04</div>
                            </div>

                            <div className="space-y-16">
                                <div className="space-y-6">
                                    <h4 className="text-[#D4AF37] font-black text-xs uppercase tracking-[0.5em] flex items-center gap-4">
                                        <span className="w-12 h-[1px] bg-[#D4AF37]"></span> OPERATIONAL CAPABILITIES
                                    </h4>
                                    <h2 className={`text-6xl md:text-8xl font-black italic ${textPrimary} uppercase tracking-tighter leading-[0.8]`}>ELITE SERVICES</h2>
                                </div>

                                <div className="space-y-12">
                                    <div className="group border-l border-white/5 pl-8 hover:border-[#D4AF37] transition-all">
                                        <h3 className="text-3xl font-black italic text-[#D4AF37] mb-3 group-hover:translate-x-3 transition-transform duration-500 uppercase">01. 24K Custom Plating</h3>
                                        <p className={`${textPrimary} text-sm font-bold uppercase leading-relaxed opacity-70`}>
                                            Standard hardware transformed into legacy assets. We apply industrial-grade 24K Gold, Rose Gold, and Platinum finishes with surgical precision.
                                        </p>
                                    </div>

                                    <div className="group border-l border-white/5 pl-8 hover:border-[#D4AF37] transition-all">
                                        <h3 className="text-3xl font-black italic text-[#D4AF37] mb-3 group-hover:translate-x-3 transition-transform duration-500 uppercase">02. Mirror Polishing</h3>
                                        <p className={`${textPrimary} text-sm font-bold uppercase leading-relaxed opacity-70`}>
                                            A glass-like surface that defines prestige. Our multi-stage process eliminates factory imperfections for a high-gloss finish that demands absolute attention.
                                        </p>
                                    </div>

                                    <div className="group border-l border-white/5 pl-8 hover:border-[#D4AF37] transition-all">
                                        <h3 className="text-3xl font-black italic text-[#D4AF37] mb-3 group-hover:translate-x-3 transition-transform duration-500 uppercase">03. Master Engraving</h3>
                                        <p className={`${textPrimary} text-sm font-bold uppercase leading-relaxed opacity-70`}>
                                            Intricate scrollwork, bespoke logos, and commemorative text applied with laser-focused accuracy. Make your build truly unique.
                                        </p>
                                    </div>
                                </div>
                                
                                <button 
                                    onClick={() => { setCurrentPage(Page.Customizer); window.scrollTo(0,0); }}
                                    className="hud-border bg-[#D4AF37] text-black font-black px-16 py-6 uppercase tracking-[0.3em] text-[11px] hover:brightness-125 transition-all shadow-2xl"
                                >
                                    INITIALIZE CUSTOM BUILD
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* RECENT ACQUISITIONS / TESTIMONIALS */}
                    <div className="mt-40 pt-20 border-t border-white/5">
                        <div className="text-center mb-20">
                            <h2 className={`text-5xl md:text-7xl font-black italic ${textPrimary} uppercase tracking-tighter leading-none`}>RECENT REVIEWS</h2>
                             <p className="text-[#D4AF37] font-black uppercase tracking-[0.4em] text-sm mt-4">VERIFIED CUSTOMER BUILDS</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            {[
                                {
                                    user: "Ghost_Actual",
                                    review: "Absolutely insane craftsmanship. The gold plating is flawless.",
                                    rating: 5,
                                    date: "JAN 14, 2026",
                                    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQusGr1TkWGR4CftEGGbmKCD8UCZHGVlTShhQ&s"
                                },
                                {
                                    user: "Mercenary_K",
                                    review: "Worth every bitcoin. Cycles perfectly and turns heads at the range.",
                                    rating: 5,
                                    date: "DEC 28, 2025",
                                    img: "https://i.redd.it/dsjsetddpit21.jpg"
                                },
                                {
                                    user: "Viper_One",
                                    review: "Secure delivery was fast. The engraving detail is surgical.",
                                    rating: 5,
                                    date: "FEB 02, 2026",
                                    img: "https://i.imgur.com/2GYThQM.jpeg"
                                },
                                {
                                    user: "Shadow_Ops",
                                    review: "Best custom work I've seen. O.G Bullets is the real deal.",
                                    rating: 5,
                                    date: "JAN 30, 2026",
                                    img: "https://i.imgur.com/H95sOwn.jpeg"
                                }
                            ].map((item, idx) => (
                                <div key={idx} className={`hud-border ${bgPanel} p-6 flex flex-col group hover:transform hover:scale-105 transition-all duration-500`}>
                                    <div className="aspect-square mb-6 overflow-hidden border border-[#D4AF37]/20 relative">
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10"></div>
                                        <img src={item.img} alt="Customer Build" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                                        <div className="absolute bottom-3 left-3 z-20">
                                            <div className="text-[#D4AF37] text-[9px] font-black uppercase tracking-widest bg-black/50 px-2 py-1 backdrop-blur-sm">VERIFIED_PURCHASE</div>
                                        </div>
                                    </div>
                                    <div className="space-y-3 flex-grow">
                                        <div className="flex justify-between items-start">
                                            <h4 className={`${textPrimary} font-black italic uppercase tracking-wider text-sm`}>{item.user}</h4>
                                            <span className="text-gray-500 text-[9px] font-mono">{item.date}</span>
                                        </div>
                                        <div className="flex text-[#D4AF37] text-[10px] gap-1">
                                            {[...Array(5)].map((_, i) => (
                                                <i key={i} className={`fas fa-star ${i < item.rating ? '' : 'opacity-30'}`}></i>
                                            ))}
                                        </div>
                                        <p className={`${textSecondary} text-[11px] font-bold leading-relaxed uppercase opacity-80 line-clamp-3`}>"{item.review}"</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
              )}

              {currentPage === Page.Shop && (
                <div className="flex flex-col lg:flex-row gap-12">
                    <aside className="w-full lg:w-80 flex-shrink-0">
                    <div className="space-y-8 sticky top-32">
                        <div 
                            className={`flex justify-between items-center border-b border-[#D4AF37]/40 pb-3 cursor-pointer lg:cursor-default group`}
                            onClick={() => setIsFiltersOpen(!isFiltersOpen)}
                        >
                            <h3 className={`${textPrimary} font-black italic text-xl tracking-tighter uppercase group-hover:text-[#D4AF37] transition-colors`}>OPERATIONAL FILTERS //</h3>
                            <div className="lg:hidden text-[#D4AF37]">
                                <i className={`fas fa-chevron-down transition-transform duration-300 ${isFiltersOpen ? 'rotate-180' : ''}`}></i>
                            </div>
                        </div>
                        
                        <div className={`space-y-8 ${isFiltersOpen ? 'block' : 'hidden'} lg:block`}>
                            <div className="space-y-4 pb-8 border-b border-white/5">
                                <h3 className={`${textPrimary} font-black italic text-lg flex justify-between items-center uppercase tracking-tighter`}>
                                    ACTIVE CART <i className="fas fa-shopping-cart text-[#D4AF37] text-sm"></i>
                                </h3>
                                {cart.length === 0 ? (
                                    <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest italic">No assets staged for deployment.</p>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="max-h-48 overflow-y-auto space-y-3 pr-2 scrollbar-thin">
                                            {cart.map((item, idx) => (
                                                <div key={idx} className="flex gap-3 items-start border-b border-white/5 pb-3 last:border-0">
                                                    <img src={item.image} className="w-10 h-10 object-cover border border-[#D4AF37]/30 p-1 bg-black" alt="" />
                                                    <div className="flex-1 min-w-0">
                                                        <span className={`${textPrimary} truncate text-[10px] font-black uppercase block tracking-tight`}>{item.name}</span>
                                                        <div className="flex justify-between mt-1">
                                                            <span className="text-gray-500 text-[10px] font-mono">Q: {item.quantity}</span>
                                                            <span className="text-[#D4AF37] text-[10px] font-black">${(item.finalPrice || item.salePrice || item.price).toLocaleString()}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="border-t border-[#D4AF37]/30 pt-3 flex justify-between items-center text-xs font-black uppercase tracking-widest">
                                            <span className={textPrimary}>SUBTOTAL</span>
                                            <span className="gold-gradient italic">${subtotal.toLocaleString()}</span>
                                        </div>
                                        <button onClick={() => setCurrentPage(Page.Checkout)} className="w-full bg-[#D4AF37] text-black text-[10px] font-black py-3 uppercase tracking-[0.2em] hover:brightness-125 shadow-lg">FINALIZE CHECKOUT</button>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-1 pb-8 border-b border-white/5">
                                <p className="text-[11px] text-[#D4AF37] font-black uppercase tracking-[0.4em] mb-4">CATEGORIES</p>
                            {CATEGORIES.map(cat => (
                                <button key={cat} onClick={() => setActiveCategory(cat)} className={`w-full text-left px-4 py-3 text-[11px] font-black uppercase tracking-[0.2em] transition-all relative flex justify-between items-center group border border-transparent ${activeCategory === cat ? 'bg-[#D4AF37] text-black border-[#D4AF37]' : `${textSecondary} hover:${textPrimary} hover:border-[#D4AF37]/20`}`}>
                                <span>{cat}</span>
                                <span className={`text-[9px] font-mono ${activeCategory === cat ? 'text-black/60' : 'text-gray-500 group-hover:text-gray-300'}`}>[{getCategoryCount(cat)}]</span>
                                </button>
                            ))}
                            </div>

                            <div className="space-y-4 pb-8 border-b border-white/5">
                                <p className="text-[11px] text-[#D4AF37] font-black uppercase tracking-[0.4em]">BUDGET LIMITS</p>
                                <div className="flex gap-3">
                                    <button onClick={() => setPriceRange([0, 500])} className={`flex-1 py-3 border text-[10px] font-black uppercase transition-all ${priceRange[1] === 500 ? 'bg-[#D4AF37] text-black border-[#D4AF37]' : 'border-white/10 text-gray-500 hover:border-[#D4AF37]/50'}`}>LOW</button>
                                    <button onClick={() => setPriceRange([0, 5000])} className={`flex-1 py-3 border text-[10px] font-black uppercase transition-all ${priceRange[1] === 5000 ? 'bg-[#D4AF37] text-black border-[#D4AF37]' : 'border-white/10 text-gray-500 hover:border-[#D4AF37]/50'}`}>MID</button>
                                    <button onClick={() => setPriceRange([0, 100000])} className={`flex-1 py-3 border text-[10px] font-black uppercase transition-all ${priceRange[1] === 100000 ? 'bg-[#D4AF37] text-black border-[#D4AF37]' : 'border-white/10 text-gray-500 hover:border-[#D4AF37]/50'}`}>HIGH</button>
                                </div>
                            </div>
                        </div>
                    </div>
                    </aside>

                    <div className="flex-grow">
                    <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
                        <div>
                            <h2 className={`text-5xl md:text-6xl font-black italic ${textPrimary} uppercase tracking-tighter leading-none`}>{activeCategory} //</h2>
                            <p className="text-[11px] text-[#D4AF37] font-black uppercase tracking-[0.4em] mt-3 opacity-60">Listing {filteredProducts.length} high-tier tactical assets</p>
                        </div>
                        <div className="flex gap-4">
                            <select 
                                value={sortBy} 
                                onChange={(e) => setSortBy(e.target.value as SortOption)}
                                className={`${isDarkMode ? 'bg-[#0a0a0a] text-gray-400' : 'bg-white text-gray-600'} border border-white/10 text-[10px] font-black uppercase tracking-[0.2em] px-6 py-3 focus:outline-none focus:border-[#D4AF37] appearance-none cursor-pointer`}
                            >
                                <option value="NAME">ALPHA SORT (A-Z)</option>
                                <option value="PRICE_ASC">COST: LOW-HIGH</option>
                                <option value="PRICE_DESC">COST: HIGH-LOW</option>
                                <option value="RATING">PERFORMANCE (RATING)</option>
                            </select>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16 mb-20">
                        {displayedProducts.map(p => (
                        <div key={p.id} className="group cursor-pointer flex flex-col h-full hover:translate-y-[-8px] transition-all duration-500" onClick={() => setSelectedProduct(p)}>
                            <div className={`hud-border ${isDarkMode ? 'bg-[#0a0a0a]/50' : 'bg-gray-50'} aspect-[4/3] flex items-center justify-center p-10 overflow-hidden relative shadow-lg`}>
                            {p.isCustomizable && (
                                <div className="absolute top-3 right-3 bg-[#D4AF37]/90 text-black text-[9px] font-black px-3 py-1 z-10 uppercase italic tracking-widest shadow-lg">CUSTOMIZABLE</div>
                            )}
                            <img src={p.image} className="max-w-full max-h-full object-contain transform group-hover:scale-110 transition-transform duration-700 filter drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]" alt={p.name} />
                            </div>
                            <div className="mt-6 space-y-3 flex-grow">
                            <div className="flex justify-between items-center">
                                <p className="text-[#D4AF37] text-[10px] font-black uppercase tracking-[0.3em]">{p.category}</p>
                                {p.tag && <span className="text-white/40 text-[9px] font-black uppercase border border-white/10 px-2 py-0.5 tracking-tighter">{p.tag}</span>}
                            </div>
                            <h4 className={`text-xl font-black ${textPrimary} uppercase italic tracking-tighter leading-none group-hover:text-[#D4AF37] transition-colors`}>{p.name}</h4>
                            <div className="flex justify-between items-center pt-2">
                                {renderStars(p.rating)}
                                <p className={`${textPrimary} font-black text-lg italic tracking-tighter`}>${(p.salePrice || p.price).toLocaleString()}</p>
                            </div>
                            </div>
                            <div className="mt-8">
                                <button onClick={(e) => {e.stopPropagation(); handleBuyNow(p);}} className="w-full bg-[#D4AF37] text-black text-[11px] font-black py-4 uppercase tracking-[0.3em] hover:brightness-125 transition-all shadow-xl">VIEW SPECS</button>
                            </div>
                        </div>
                        ))}
                    </div>

                    {totalPages > 1 && (
                        <div className="flex justify-center items-center gap-4 pt-12 border-t border-white/5">
                            <button 
                                disabled={productPage === 1}
                                onClick={() => { setProductPage(p => Math.max(1, p - 1)); shopRef.current?.scrollIntoView({behavior: 'smooth'}); }}
                                className={`px-8 py-4 border ${productPage === 1 ? 'border-white/5 text-gray-700 cursor-not-allowed' : 'border-[#D4AF37]/30 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-black cursor-pointer'} text-[11px] font-black uppercase transition-all tracking-[0.3em]`}
                            >
                                PREV
                            </button>
                            <div className="flex gap-2 mx-4">
                                {Array.from({length: totalPages}).map((_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => { setProductPage(i + 1); shopRef.current?.scrollIntoView({behavior: 'smooth'}); }}
                                        className={`w-12 h-12 flex items-center justify-center border ${productPage === i + 1 ? 'bg-[#D4AF37] text-black border-[#D4AF37]' : 'border-white/10 text-gray-500 hover:border-[#D4AF37]'} text-[11px] font-black transition-all`}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                            </div>
                            <button 
                                disabled={productPage === totalPages}
                                onClick={() => { setProductPage(p => Math.min(totalPages, p + 1)); shopRef.current?.scrollIntoView({behavior: 'smooth'}); }}
                                className={`px-8 py-4 border ${productPage === totalPages ? 'border-white/5 text-gray-700 cursor-not-allowed' : 'border-[#D4AF37]/30 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-black cursor-pointer'} text-[11px] font-black uppercase transition-all tracking-[0.3em]`}
                            >
                                NEXT
                            </button>
                        </div>
                    )}
                    </div>
                </div>
              )}
            </div>
          </div>
        );

      case Page.Customizer:
        const customizableProducts = PRODUCTS.filter(p => p.isCustomizable);
        return (
          <div className="max-w-7xl mx-auto px-4 py-24 animate-fade-in cyber-grid">
             <div className="text-center mb-20">
                <h2 className="text-6xl md:text-9xl font-black italic gold-gradient uppercase tracking-tighter leading-none mb-4">CUSTOM ARMORY</h2>
                <div className="w-32 h-1 bg-[#D4AF37] mx-auto mb-6"></div>
                <p className="text-[#D4AF37] font-black uppercase tracking-[0.6em] text-sm opacity-80">SELECT BASE PLATFORM FOR ELITE MODIFICATION</p>
             </div>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-12">
                {customizableProducts.map(p => (
                   <div key={p.id} className={`hud-border ${bgPanel} p-10 flex flex-col group cursor-pointer hover:shadow-2xl transition-all duration-700`} onClick={() => { setSelectedProduct(p); setIsCustomizing(true); }}>
                      <div className="aspect-[4/3] flex items-center justify-center mb-10 relative overflow-hidden">
                         <div className="absolute inset-0 bg-gradient-to-br from-[#D4AF37]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                         <img src={p.image} className="max-w-full max-h-full object-contain group-hover:scale-110 transition-transform duration-1000 filter drop-shadow-[0_15px_30px_rgba(0,0,0,0.6)]" alt={p.name} />
                         <div className="absolute bottom-0 right-0">
                            <i className="fas fa-cog text-5xl text-[#D4AF37] animate-[spin_4s_linear_infinite] opacity-0 group-hover:opacity-100 transition-opacity"></i>
                         </div>
                      </div>
                      <h3 className={`text-3xl font-black italic ${textPrimary} uppercase tracking-tighter leading-none mb-2`}>{p.name}</h3>
                      <p className="text-[#D4AF37] font-black text-sm uppercase tracking-widest mb-8">BASE PRICE: ${(p.salePrice || p.price).toLocaleString()}</p>
                      <button className="mt-auto w-full bg-[#D4AF37] text-black font-black py-5 uppercase text-[11px] tracking-[0.3em] hover:brightness-125 shadow-xl flex items-center justify-center gap-3">
                        <i className="fas fa-tools"></i> START CONFIGURATION
                      </button>
                   </div>
                ))}
             </div>
          </div>
        );

      case Page.Checkout:
          return (
              <div className="max-w-5xl mx-auto px-4 py-24 animate-fade-in">
                  <div className="text-center mb-20">
                    <h2 className="text-6xl md:text-8xl font-black italic gold-gradient uppercase tracking-tighter leading-none">SECURE CHECKOUT</h2>
                    <p className="text-[#D4AF37] font-black uppercase tracking-[0.5em] text-sm mt-4">ENCRYPTED TRANSACTION PROTOCOL ACTIVE</p>
                  </div>

                  <div className={`grid grid-cols-1 lg:grid-cols-12 gap-16 ${bgPanel} p-12 border-t-8 border-[#D4AF37] shadow-2xl`}>
                      <div className="lg:col-span-7 space-y-16">
                          <div className="space-y-8">
                              <h3 className={`text-3xl font-black ${textPrimary} italic uppercase border-b border-white/5 pb-4 tracking-tighter`}>01. DROP COORDINATES</h3>
                              <div className="grid grid-cols-2 gap-6">
                                  <input type="text" placeholder="FIRST NAME" className={`${inputBg} p-5 text-[11px] font-black tracking-widest ${textPrimary} uppercase focus:border-[#D4AF37] outline-none transition-all`} />
                                  <input type="text" placeholder="LAST NAME" className={`${inputBg} p-5 text-[11px] font-black tracking-widest ${textPrimary} uppercase focus:border-[#D4AF37] outline-none transition-all`} />
                                  <input type="text" placeholder="PRIMARY SHIPPING ADDRESS" className={`col-span-2 ${inputBg} p-5 text-[11px] font-black tracking-widest ${textPrimary} uppercase focus:border-[#D4AF37] outline-none transition-all`} />
                                  <input type="text" placeholder="CITY / SECTOR" className={`${inputBg} p-5 text-[11px] font-black tracking-widest ${textPrimary} uppercase focus:border-[#D4AF37] outline-none transition-all`} />
                                  <input type="text" placeholder="POSTAL CODE" className={`${inputBg} p-5 text-[11px] font-black tracking-widest ${textPrimary} uppercase focus:border-[#D4AF37] outline-none transition-all`} />
                              </div>
                          </div>

                          <div className="space-y-8 pt-12 border-t border-white/5">
                              <h3 className={`text-3xl font-black ${textPrimary} italic uppercase border-b border-white/5 pb-4 tracking-tighter`}>02. PAYMENT PROTOCOL</h3>
                              
                              <p className={`${textPrimary} font-black uppercase text-xs tracking-[0.3em] opacity-70`}>COPY DESIGNATED BITCOIN WALLET</p>
                              
                              <div className="bg-black p-6 border border-red-900/40 text-center relative group">
                                  <code className="text-[#FF0000] font-black text-sm md:text-xl break-all select-all font-mono tracking-tighter drop-shadow-[0_0_10px_rgba(255,0,0,0.3)]">
                                      bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh
                                  </code>
                                  <div className="absolute inset-0 bg-red-900/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                              </div>

                              <div className="flex justify-center py-8">
                                  <div className="bg-white p-3 border-4 border-[#D4AF37]/50 shadow-2xl rotate-1">
                                    <img 
                                        src="https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh" 
                                        alt="Payment QR" 
                                        className="w-56 h-56" 
                                    />
                                  </div>
                              </div>

                              <button 
                                onClick={handleConfirmPayment}
                                className="w-full bg-[#D4AF37] text-black font-black py-7 text-2xl uppercase tracking-[0.4em] hover:brightness-125 flex items-center justify-center gap-4 shadow-[0_0_30px_rgba(212,175,55,0.4)] animate-pulse italic"
                              >
                                  AUTHORIZE TRANSACTION
                              </button>
                          </div>
                      </div>

                      <div className="lg:col-span-5 space-y-12">
                          <h3 className={`text-3xl font-black ${textPrimary} italic uppercase border-b border-white/5 pb-4 tracking-tighter`}>MISSION GUIDE</h3>
                          
                          <div className="space-y-12">
                              <div className="space-y-4">
                                  <div className="flex items-center gap-4">
                                     <span className="w-8 h-8 bg-[#D4AF37] flex items-center justify-center text-black font-black text-sm italic">01</span>
                                     <h4 className={`${textPrimary} font-black uppercase text-xs tracking-widest`}>SELECT BITCOIN (BTC)</h4>
                                  </div>
                                  <p className={`${textSecondary} text-[11px] font-bold uppercase tracking-tight leading-relaxed`}>Select the correct asset type and enter the calculated mission total from this terminal.</p>
                                  <div className="border border-white/10 p-3 bg-white/5 hud-border">
                                    <img src="https://framerusercontent.com/images/BxglwCrCpt9Tt3zZTzislu1AZOM.svg" alt="BTC Guide" className="w-full h-auto grayscale brightness-125" />
                                  </div>
                              </div>

                              <div className="space-y-4">
                                  <div className="flex items-center gap-4">
                                     <span className="w-8 h-8 bg-[#D4AF37] flex items-center justify-center text-black font-black text-sm italic">02</span>
                                     <h4 className={`${textPrimary} font-black uppercase text-xs tracking-widest`}>UPLINK WALLET ADDRESS</h4>
                                  </div>
                                  <p className={`${textSecondary} text-[11px] font-bold uppercase tracking-tight leading-relaxed`}>Ensure the BTC wallet address is exact. Incorrect uplinks will result in asset loss.</p>
                                  <div className="border border-white/10 p-3 bg-white/5 hud-border">
                                     <img src="https://framerusercontent.com/images/TI7jPU1WYENfHo8u9WfGBilvjQ0.svg" alt="QR Guide" className="w-full h-auto grayscale brightness-125" />
                                  </div>
                              </div>

                              <div className="space-y-4">
                                  <div className="flex items-center gap-4">
                                     <span className="w-8 h-8 bg-[#D4AF37] flex items-center justify-center text-black font-black text-sm italic">03</span>
                                     <h4 className={`${textPrimary} font-black uppercase text-xs tracking-widest`}>EASY PAY INTERFACE</h4>
                                  </div>
                                  <div className="border border-white/10 p-3 bg-white/5 hud-border">
                                    <img src="https://framerusercontent.com/images/aFwVR9F3XUaWHo6DwAo8DCXKpCE.svg" alt="Payment Methods" className="w-full h-auto grayscale brightness-125" />
                                  </div>
                              </div>
                          </div>
                      </div>
                  </div>
              </div>
          );

      case Page.HowToPay:
        return (
          <div className="max-w-6xl mx-auto px-4 py-24 space-y-20 animate-fade-in cyber-grid">
            <h2 className="text-7xl md:text-9xl font-black italic gold-gradient uppercase text-center tracking-tighter leading-none">PAYMENT PROTOCOLS</h2>
            <div className="grid md:grid-cols-2 gap-16">
              <div className={`hud-border ${bgPanel} p-12 space-y-8 shadow-2xl`}>
                <h3 className="text-[#D4AF37] text-4xl font-black italic uppercase tracking-tighter">01. CASH APP</h3>
                <div className={`space-y-5 text-[11px] font-black uppercase tracking-[0.2em] ${textPrimary} opacity-70`}>
                  <p className="flex items-center gap-3"><span className="w-2 h-2 bg-[#D4AF37]"></span> INITIALIZE CASH APP & INPUT TOTAL</p>
                  <p className="flex items-center gap-3"><span className="w-2 h-2 bg-[#D4AF37]"></span> EXECUTE PAYMENT TO PROVIDED $CASHTAG</p>
                  <p className="flex items-center gap-3"><span className="w-2 h-2 bg-[#D4AF37]"></span> LOG ORDER ID IN "FOR" FIELD</p>
                </div>
                <a href="https://youtu.be/9LpC_5Ke5HE" target="_blank" className="block hud-border overflow-hidden group">
                  <img src="https://img.youtube.com/vi/9LpC_5Ke5HE/maxresdefault.jpg" className="w-full grayscale brightness-50 group-hover:grayscale-0 group-hover:brightness-100 transition-all duration-700" alt="Guide" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <i className="fas fa-play-circle text-6xl text-[#D4AF37] opacity-60 group-hover:scale-110 transition-transform"></i>
                  </div>
                </a>
              </div>
              <div className={`hud-border ${bgPanel} p-12 space-y-8 shadow-2xl`}>
                <h3 className="text-[#D4AF37] text-4xl font-black italic uppercase tracking-tighter">02. BITCOIN</h3>
                <div className={`space-y-5 text-[11px] font-black uppercase tracking-[0.2em] ${textPrimary} opacity-70`}>
                  <p className="flex items-center gap-3"><span className="w-2 h-2 bg-[#D4AF37]"></span> SELECT "PAY WITH BITCOINS" AT TERMINAL</p>
                  <p className="flex items-center gap-3"><span className="w-2 h-2 bg-[#D4AF37]"></span> UPLINK VIA ADDRESS OR QR SCAN</p>
                  <p className="flex items-center gap-3"><span className="w-2 h-2 bg-[#D4AF37]"></span> VERIFY EXACT BTC TRANSMISSION</p>
                </div>
                <a href="https://youtu.be/jhcYRj3sQaQ" target="_blank" className="block hud-border overflow-hidden group">
                  <img src="https://img.youtube.com/vi/jhcYRj3sQaQ/maxresdefault.jpg" className="w-full grayscale brightness-50 group-hover:grayscale-0 group-hover:brightness-100 transition-all duration-700" alt="Guide" />
                   <div className="absolute inset-0 flex items-center justify-center">
                    <i className="fas fa-play-circle text-6xl text-[#D4AF37] opacity-60 group-hover:scale-110 transition-transform"></i>
                  </div>
                </a>
              </div>
            </div>
          </div>
        );

      case Page.Bitcoin:
        return (
          <div className="max-w-6xl mx-auto px-4 py-24 space-y-20 animate-fade-in">
            <div className="text-center space-y-8">
                <h2 className="text-7xl md:text-9xl font-black italic gold-gradient uppercase tracking-tighter leading-none">ACQUIRE CRYPTO</h2>
                <div className={`p-12 ${bgPanel} hud-border relative overflow-hidden shadow-2xl`}>
                     <h3 className={`text-4xl font-black italic ${textPrimary} uppercase tracking-tighter mb-8 relative z-10`}>BITPAY PROTOCOL: ONLINE OR MOBILE INTERFACE</h3>
                     <p className={`${textPrimary} font-bold uppercase text-xs md:text-base leading-relaxed relative z-10 max-w-4xl mx-auto opacity-70 tracking-wide`}>
                        Execute cryptocurrency acquisitions via credit card, debit card, or primary bank accounts. Supports Apple Pay, Google Pay, Venmo, PayPal, and Cash App through BitPay’s verified network. Rapid delivery to primary wallets with zero third-party custody.
                     </p>
                     <div className="absolute top-[-50px] right-[-50px] text-[30rem] opacity-[0.03] text-[#D4AF37] rotate-12 pointer-events-none font-black z-0">BTC</div>
                </div>
            </div>
            
            <div className="space-y-10">
                {[
                  {step: "01", title: "SELECT ASSET", text: "Choose from top-tier cryptocurrencies. Define acquisition volume.", img: "https://framerusercontent.com/images/BxglwCrCpt9Tt3zZTzislu1AZOM.svg"},
                  {step: "02", title: "UPLINK DESTINATION", text: "Provide designated Bitcoin reception address. Use non-custodial storage.", img: "https://framerusercontent.com/images/BxglwCrCpt9Tt3zZTzislu1AZOM.svg"},
                  {step: "03", title: "EXECUTE & RECEIVE", text: "Select optimized rate and authorize via primary payment methods.", img: "https://framerusercontent.com/images/TI7jPU1WYENfHo8u9WfGBilvjQ0.svg"}
                ].map((item, idx) => (
                  <div key={idx} className={`hud-border ${bgPanel} p-10 flex flex-col md:flex-row items-center gap-12 group hover:bg-[#D4AF37]/5 transition-all duration-700`}>
                      <div className="flex-shrink-0 w-24 h-24 bg-gradient-to-br from-[#D4AF37] to-[#8a6d19] flex items-center justify-center text-black font-black text-6xl italic transform -skew-x-12 shadow-2xl">
                          {item.step}
                      </div>
                      <div className="flex-1 text-center md:text-left space-y-4">
                          <h4 className={`text-3xl md:text-5xl font-black ${textPrimary} uppercase italic tracking-tighter`}>{item.title}</h4>
                          <p className={`${textPrimary} font-bold uppercase text-xs md:text-sm tracking-widest opacity-60`}>{item.text}</p>
                      </div>
                      <div className="flex-shrink-0 w-full md:w-72">
                           <img src={item.img} className="w-full h-auto drop-shadow-2xl grayscale brightness-125 group-hover:grayscale-0 transition-all duration-1000" alt={item.title} />
                      </div>
                  </div>
                ))}
            </div>

            <div className="flex justify-center pt-12">
                 <button onClick={handleConfirmPayment} className="hud-border bg-[#D4AF37] text-black font-black px-16 py-7 uppercase tracking-[0.4em] text-2xl hover:brightness-125 transition-all shadow-[0_0_50px_rgba(212,175,55,0.4)] animate-pulse flex items-center gap-6 italic">
                    <i className="fas fa-external-link-alt"></i> PROCEED TO BITPAY TERMINAL
                 </button>
            </div>
          </div>
        );

      case Page.Contact:
        return (
          <div className="max-w-5xl mx-auto px-4 py-40 animate-fade-in text-center cyber-grid">
            <h2 className="text-7xl md:text-9xl font-black italic gold-gradient uppercase tracking-tighter leading-none mb-16">TACTICAL COMMS</h2>
            <div className="flex justify-center">
              <div className={`hud-border ${bgPanel} p-16 max-w-2xl w-full shadow-2xl relative overflow-hidden`}>
                <div className="absolute top-0 left-0 w-full h-1 bg-[#D4AF37] opacity-50"></div>
                <h4 className={`text-2xl font-black uppercase ${textPrimary} mb-4 tracking-[0.3em]`}>SECURE CHANNEL (EMAIL)</h4>
                <p className="text-2xl md:text-4xl font-black text-[#D4AF37] tracking-tighter italic hover:scale-105 transition-transform cursor-copy" onClick={() => navigator.clipboard.writeText('comms@ogbullets.com')}>
                  COMMS@OGBULLETS.COM
                </p>
                <div className="mt-8 text-[9px] text-gray-500 font-mono uppercase tracking-widest opacity-40">ENCRYPTION: AES-256 ACTIVE</div>
              </div>
            </div>
          </div>
        );

      case Page.Testimonials:
        const TESTIMONIALS = [
          {
            name: "Sgt. Miller", 
            text: "OGBullets is the only armory I trust. My 1911 Gold Edition arrived in record time. Impeccable finish.", 
            rank: "VERIFIED_OPERATOR", 
            date: "JAN 02, 2026", 
            rating: 5,
            img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQusGr1TkWGR4CftEGGbmKCD8UCZHGVlTShhQ&s"
          },
          {
            name: "Ghost_Walker", 
            text: "The custom AK builds are unmatched. Precision work on the feed ramps and trigger assembly.", 
            rank: "FIELD_SPECIALIST", 
            date: "DEC 15, 2025", 
            rating: 5,
            img: "https://i.redd.it/dsjsetddpit21.jpg"
          },
          {
            name: "R. Jenkins", 
            text: "Acquired a custom piece last month. The detail in the gold plating is surgical.", 
            rank: "PRIVATE_SECURITY", 
            date: "NOV 28, 2025", 
            rating: 5,
            img: "https://i.imgur.com/2GYThQM.jpeg"
          },
          {
            name: "Major T. Brandt", 
            text: "Reliability is my primary concern. This platform cycles every variant of ammo I've fed it.", 
            rank: "CONSULTANT", 
            date: "OCT 10, 2025", 
            rating: 5,
            img: "https://i.imgur.com/H95sOwn.jpeg"
          },
          {
            name: "VIP Protection 5", 
            text: "Professional, discrete, and fast. The only way to procure elite assets securely.", 
            rank: "LIAISON", 
            date: "SEPT 04, 2025", 
            rating: 5,
            img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS-VL2TBtVpfZCAtr9tDrn71Pz-fxUunNHHFw&s"
          },
          {
            name: "S. O'Neill", 
            text: "Flawless crypto payment experience. Asset delivered within deployment window.", 
            rank: "OPERATOR", 
            date: "JULY 22, 2025", 
            rating: 5,
            img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQYgVE8nLlw2d9ZTIV_HZ-DtaJwwdDKxqWSEg&s"
          }
        ];
        return (
          <div className="max-w-7xl mx-auto px-4 py-24 space-y-20 animate-fade-in cyber-grid">
             <div className="text-center">
                <h2 className="text-7xl md:text-9xl font-black italic gold-gradient uppercase tracking-tighter leading-none">FIELD REPORTS</h2>
                <p className="text-[#D4AF37] font-black uppercase tracking-[0.6em] text-sm mt-4">UNEDITED OPERATOR FEEDBACK</p>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
               {TESTIMONIALS.map((t, idx) => (
                 <div key={idx} className={`hud-border ${bgPanel} p-0 overflow-hidden flex flex-col group hover:translate-y-[-10px] transition-all duration-500`}>
                    <div className="h-64 w-full relative overflow-hidden border-b border-[#D4AF37]/20">
                         <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10"></div>
                         <img src={t.img} alt={t.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 transform group-hover:scale-110" />
                         <div className="absolute bottom-4 left-4 z-20">
                             <h4 className="text-white font-black uppercase tracking-widest italic text-lg drop-shadow-md">{t.name}</h4>
                             <span className="text-[10px] text-[#D4AF37] font-black uppercase tracking-[0.3em] bg-black/60 px-2 py-0.5">{t.rank}</span>
                         </div>
                    </div>
                    <div className="p-8 space-y-4 flex-grow flex flex-col justify-between">
                        <p className={`${textPrimary} font-bold italic text-sm leading-relaxed opacity-80`}>"{t.text}"</p>
                        <div className="flex justify-between items-center pt-4 border-t border-[#D4AF37]/10">
                            <p className="text-[10px] text-gray-500 font-mono tracking-tighter">{t.date}</p>
                            {renderStars(t.rating)}
                        </div>
                    </div>
                 </div>
               ))}
            </div>
          </div>
        );

      default:
        return <div className="p-40 text-center uppercase font-black tracking-widest opacity-20 animate-pulse">Establishing Secure Connection...</div>;
    }
  };

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-[#050505]' : 'bg-white'} transition-colors duration-300 relative`}>
      {showCartDrawer && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[1000] flex justify-end">
          <div className={`w-full md:w-[500px] ${isDarkMode ? 'bg-[#0a0a0a]' : 'bg-white'} border-l-4 border-[#D4AF37] h-full p-12 flex flex-col relative animate-fade-in-right shadow-2xl`}>
            <button onClick={() => setShowCartDrawer(false)} className={`absolute top-8 right-8 ${isDarkMode ? 'text-white/40 hover:text-white' : 'text-black/40 hover:text-black'} transition-colors`}><i className="fas fa-times text-3xl"></i></button>
            <h3 className="text-4xl font-black gold-gradient italic uppercase tracking-tighter mb-12">STAGING AREA</h3>
            <div className="flex-1 overflow-y-auto space-y-6 pr-4 scrollbar-hide">
               {cart.length === 0 ? (
                <div className="text-center py-20 opacity-30">
                    <i className="fas fa-box-open text-6xl mb-6"></i>
                    <p className="text-sm font-black uppercase tracking-[0.5em]">No assets requisitioned.</p>
                </div>
               ) : cart.map((item, idx) => (
                 <div key={idx} className={`flex gap-6 p-6 border ${isDarkMode ? 'border-white/5 bg-black/40' : 'border-gray-200 bg-gray-50'} hud-border`}>
                    <img src={item.image} className="w-20 h-20 object-cover border border-[#D4AF37]/30 p-2 bg-black" alt="" />
                    <div className="flex-1">
                        <div className="flex justify-between items-start">
                            <span className={`text-sm font-black ${textPrimary} uppercase tracking-tight leading-tight`}>{item.name}</span>
                            <span className="text-[#D4AF37] text-sm font-black italic">${(item.finalPrice || item.salePrice || item.price).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-end mt-4">
                            <span className="text-[10px] text-[#D4AF37] font-black uppercase tracking-[0.2em] bg-[#D4AF37]/10 px-2 py-0.5">ELITE_SPEC</span>
                            <span className="text-[10px] text-gray-500 font-mono">Q: {item.quantity}</span>
                        </div>
                    </div>
                 </div>
               ))}
            </div>
            {cart.length > 0 && (
              <div className={`space-y-6 pt-10 border-t-2 ${isDarkMode ? 'border-white/10' : 'border-gray-200'}`}>
                <div className="flex justify-between items-end">
                  <p className="text-[11px] text-gray-500 uppercase font-black tracking-widest">TOTAL MISSION COST</p>
                  <p className="text-4xl gold-gradient font-black italic tracking-tighter leading-none">${subtotal.toLocaleString()}</p>
                </div>
                <button onClick={() => { setShowCartDrawer(false); setCurrentPage(Page.Checkout); }} className="w-full bg-[#D4AF37] text-black font-black py-6 uppercase text-xs tracking-[0.3em] hover:brightness-125 transition-all shadow-2xl italic">PROCEED TO SECURE UPLINK</button>
              </div>
            )}
          </div>
        </div>
      )}
      <Navbar 
        currentPage={currentPage} 
        setPage={(p) => { setSelectedProduct(null); setCurrentPage(p); window.scrollTo(0,0); }} 
        cartCount={cart.length} 
        onCartClick={() => setShowCartDrawer(true)} 
        isDarkMode={isDarkMode}
        toggleTheme={toggleTheme}
      />
      <main className="min-h-[80vh] relative z-10">{renderContent()}</main>
      <Footer isDarkMode={isDarkMode} />
    </div>
  );
};

export default App;