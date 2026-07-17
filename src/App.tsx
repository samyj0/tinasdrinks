import { useState, useMemo, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BEVERAGE_ITEMS, 
  DELIVERY_AREAS, 
  TIMELINE_MILESTONES, 
  DrinkItem, 
  PlzArea 
} from './data';
import { 
  Search, 
  MapPin, 
  CheckCircle, 
  ArrowRight, 
  Truck, 
  RefreshCw, 
  Calendar, 
  MessageSquare, 
  Phone, 
  Mail, 
  Award, 
  Clock, 
  Info, 
  ChevronRight, 
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ThumbsUp,
  SlidersHorizontal,
  ChevronDown,
  Sparkles
} from 'lucide-react';

export default function App() {
  // Navigation active tab (for smooth scrolling simulation or page tabs)
  const [activeTab, setActiveTab] = useState<'home' | 'sortiment' | 'ueber-uns' | 'liefergebiet' | 'kontakt'>('home');

  // Postal Code Checker State
  const [plzQuery, setPlzQuery] = useState('');
  const [plzResult, setPlzResult] = useState<PlzArea | null>(null);
  const [hasCheckedPlz, setHasCheckedPlz] = useState(false);

  // Beverage Filter State
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'wasser' | 'bier' | 'softdrinks' | 'saft' | 'wein'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [regionalOnly, setRegionalOnly] = useState(false);
  const [priceSort, setPriceSort] = useState<'asc' | 'desc' | 'default'>('default');

  // "My Delivery List" (Cart Simulation) State
  const [cart, setCart] = useState<{ [key: string]: number }>({});

  // Crate Calculator State
  const [eventType, setEventType] = useState<'birthday' | 'office' | 'garden' | 'dinner'>('birthday');
  const [guestCount, setGuestCount] = useState<number>(15);
  const [durationHours, setDurationHours] = useState<number>(4);

  // Interactive Timeline Milestone Active Index
  const [selectedMilestone, setSelectedMilestone] = useState<number>(0);

  // Inquiry Form State
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryEmail, setInquiryEmail] = useState('');
  const [inquiryPhone, setInquiryPhone] = useState('');
  const [inquiryPlz, setInquiryPlz] = useState('');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [inquirySubmitted, setInquirySubmitted] = useState(false);

  // Refactoring Feedback Form State (to let the user give real feedback back to the agent)
  const [feedbackCategory, setFeedbackCategory] = useState('design');
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);

  // Filtered Drinks List
  const filteredDrinks = useMemo(() => {
    let list = [...BEVERAGE_ITEMS];

    if (selectedCategory !== 'all') {
      list = list.filter(item => item.category === selectedCategory);
    }

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      list = list.filter(item => 
        item.name.toLowerCase().includes(q) || 
        item.brand.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    }

    if (regionalOnly) {
      list = list.filter(item => item.regional);
    }

    if (priceSort === 'asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (priceSort === 'desc') {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  }, [selectedCategory, searchQuery, regionalOnly, priceSort]);

  // Handle Cart Updates
  const addToCart = (id: string) => {
    setCart(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => {
      const updated = { ...prev };
      if (updated[id] <= 1) {
        delete updated[id];
      } else {
        updated[id] -= 1;
      }
      return updated;
    });
  };

  const deleteFromCart = (id: string) => {
    setCart(prev => {
      const updated = { ...prev };
      delete updated[id];
      return updated;
    });
  };

  // Cart Calculations
  const cartSummary = useMemo(() => {
    let itemsCount = 0;
    let drinksTotal = 0;
    let pfandTotal = 0;

    Object.entries(cart).forEach(([id, qty]) => {
      const drink = BEVERAGE_ITEMS.find(item => item.id === id);
      if (drink) {
        const q = qty as number;
        itemsCount += q;
        drinksTotal += drink.price * q;
        pfandTotal += drink.pfand * q;
      }
    });

    const subtotal = drinksTotal + pfandTotal;
    const isDeliveryFree = subtotal >= 30;
    const deliveryCharge = isDeliveryFree ? 0 : 4.90;
    const total = subtotal + (itemsCount > 0 ? deliveryCharge : 0);

    return {
      itemsCount,
      drinksTotal: Number(drinksTotal.toFixed(2)),
      pfandTotal: Number(pfandTotal.toFixed(2)),
      subtotal: Number(subtotal.toFixed(2)),
      deliveryCharge,
      total: Number(total.toFixed(2)),
      isDeliveryFree
    };
  }, [cart]);

  // Postal Code Check Logic
  const handleCheckPlz = (e: FormEvent) => {
    e.preventDefault();
    const area = DELIVERY_AREAS.find(a => a.code === plzQuery.trim());
    setPlzResult(area || null);
    setHasCheckedPlz(true);

    if (area) {
      setInquiryPlz(area.code);
    }
  };

  // Crate Calculator Recommendation Logic
  const calculatedRecommendation = useMemo(() => {
    // Basic heuristics for drink amounts:
    // birthday: 0.4l water/hour, 0.4l beer/hour, 0.2l softdrink/hour per guest
    // office: 0.3l water/hour, 0.1l softdrink/hour, 0.05l juice/hour per person
    // garden: 0.3l water/hour, 0.5l beer/hour, 0.3l softdrink/hour per guest
    // dinner: 0.2l water/hour, 0.2l beer/hour, 0.1l wine/hour per guest

    let waterLiters = 0;
    let beerLiters = 0;
    let softLiters = 0;
    let juiceLiters = 0;
    let wineLiters = 0;

    const hours = durationHours;
    const guests = guestCount;

    if (eventType === 'birthday') {
      waterLiters = guests * 0.3 * hours;
      beerLiters = guests * 0.4 * hours;
      softLiters = guests * 0.2 * hours;
      juiceLiters = guests * 0.1 * hours;
    } else if (eventType === 'office') {
      waterLiters = guests * 0.4 * hours;
      softLiters = guests * 0.2 * hours;
      juiceLiters = guests * 0.1 * hours;
    } else if (eventType === 'garden') {
      waterLiters = guests * 0.4 * hours;
      beerLiters = guests * 0.5 * hours;
      softLiters = guests * 0.3 * hours;
    } else { // dinner
      waterLiters = guests * 0.3 * hours;
      beerLiters = guests * 0.2 * hours;
      wineLiters = guests * 0.15 * hours;
      softLiters = guests * 0.1 * hours;
    }

    // Convert to typical crate/bottle packs
    // 1 crate of water is ~9 to 12 liters (12 x 0.7l = 8.4l or 12 x 1l = 12l) -> average 10l per crate
    // 1 crate of beer is ~8 liters (24 x 0.33l = 7.92l or 20 x 0.5l = 10l) -> average 9l per crate
    // 1 crate of soft drinks is ~8 liters
    // 1 crate of juice is ~6 liters
    // 1 box of wine is ~4.5 liters (6 x 0.75l)

    const waterCrates = Math.max(1, Math.ceil(waterLiters / 10));
    const beerCrates = beerLiters > 0 ? Math.max(1, Math.ceil(beerLiters / 9)) : 0;
    const softCrates = softLiters > 0 ? Math.max(1, Math.ceil(softLiters / 8)) : 0;
    const juiceCrates = juiceLiters > 0 ? Math.max(1, Math.ceil(juiceLiters / 6)) : 0;
    const wineCrates = wineLiters > 0 ? Math.max(1, Math.ceil(wineLiters / 4.5)) : 0;

    return {
      waterCrates,
      beerCrates,
      softCrates,
      juiceCrates,
      wineCrates,
      totalCrates: waterCrates + beerCrates + softCrates + juiceCrates + wineCrates
    };
  }, [eventType, guestCount, durationHours]);

  // Pre-fill Enquiry with Calculator Recommendation
  const applyRecommendationToInquiry = () => {
    let msg = `Hallo Tina,\nich möchte eine unverbindliche Anfrage stellen basierend auf meinem Kisten-Kalkulator:\n`;
    msg += `Anlass: ${
      eventType === 'birthday' ? 'Geburtstag' :
      eventType === 'office' ? 'Büro-Ausstattung' :
      eventType === 'garden' ? 'Gartenparty' : 'Abendessen/Dinner'
    } mit ${guestCount} Personen für ca. ${durationHours} Stunden.\n\n`;
    msg += `Empfohlenes Sortiment:\n`;
    msg += `- Wasser: ${calculatedRecommendation.waterCrates} Kiste(n)\n`;
    if (calculatedRecommendation.beerCrates > 0) msg += `- Bier: ${calculatedRecommendation.beerCrates} Kiste(n)\n`;
    if (calculatedRecommendation.softCrates > 0) msg += `- Softdrinks: ${calculatedRecommendation.softCrates} Kiste(n)\n`;
    if (calculatedRecommendation.juiceCrates > 0) msg += `- Säfte: ${calculatedRecommendation.juiceCrates} Kiste(n)\n`;
    if (calculatedRecommendation.wineCrates > 0) msg += `- Wein & Sekt: ${calculatedRecommendation.wineCrates} Kiste(n) / Box(en)\n`;
    
    msg += `\nBitte kontaktieren Sie mich zwecks Terminabsprache und genauer Getränkeauswahl!`;
    setInquiryMessage(msg);
    setActiveTab('kontakt');
    
    // Smooth scroll to contact
    const element = document.getElementById('kontakt-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Submit Beverage Inquiry Form
  const handleInquirySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!inquiryName || !inquiryEmail) return;

    // Simulate sending inquiry
    setInquirySubmitted(true);
  };

  // Submit Feedback to Agent
  const handleFeedbackSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;
    setFeedbackSent(true);
  };

  // Add all items in recommendation to checkout list
  const addRecommendationToCart = () => {
    // Reset cart and add recommended base products
    const newCart: { [key: string]: number } = {};
    
    // Map categories to first available product
    const waterBase = BEVERAGE_ITEMS.find(i => i.category === 'wasser');
    const beerBase = BEVERAGE_ITEMS.find(i => i.category === 'bier');
    const softBase = BEVERAGE_ITEMS.find(i => i.category === 'softdrinks');
    const juiceBase = BEVERAGE_ITEMS.find(i => i.category === 'saft');
    const wineBase = BEVERAGE_ITEMS.find(i => i.category === 'wein');

    if (waterBase && calculatedRecommendation.waterCrates > 0) {
      newCart[waterBase.id] = calculatedRecommendation.waterCrates;
    }
    if (beerBase && calculatedRecommendation.beerCrates > 0) {
      newCart[beerBase.id] = calculatedRecommendation.beerCrates;
    }
    if (softBase && calculatedRecommendation.softCrates > 0) {
      newCart[softBase.id] = calculatedRecommendation.softCrates;
    }
    if (juiceBase && calculatedRecommendation.juiceCrates > 0) {
      newCart[juiceBase.id] = calculatedRecommendation.juiceCrates;
    }
    if (wineBase && calculatedRecommendation.wineCrates > 0) {
      newCart[wineBase.id] = calculatedRecommendation.wineCrates;
    }

    setCart(newCart);
    setActiveTab('sortiment');
    const element = document.getElementById('sortiment-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#2D2A26] font-sans antialiased selection:bg-[#E6E2DA] selection:text-[#4A5D4E] scroll-smooth">
      
      {/* 1. Header & Navigation */}
      <header className="sticky top-0 z-40 bg-[#FAF9F6]/90 backdrop-blur-md border-b border-[#E6E2DA] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            
            {/* Logo */}
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => { setActiveTab('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
              <div className="w-11 h-11 bg-white rounded-xl flex items-center justify-center p-0.5 shadow-sm border border-[#E6E2DA]/50 transition-transform hover:scale-105">
                <img 
                  src="https://www.tinas-getraenke.de/_tg/wp-content/uploads/2016/12/tina-logo@2x.png" 
                  alt="Tina's Logo" 
                  className="max-h-full max-w-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <span className="text-xl font-bold tracking-tight text-[#4A5D4E] font-sans">TINAS <span className="font-light text-[#8C7B67]">GETRÄNKE</span></span>
                <span className="block text-[10px] uppercase tracking-widest text-[#8C7B67] font-semibold -mt-1">Lieferservice & Shop</span>
              </div>
            </div>

            {/* Nav Menu */}
            <nav className="hidden md:flex space-x-8 text-sm font-medium">
              {[
                { key: 'home', label: 'Startseite' },
                { key: 'sortiment', label: 'Unser Sortiment' },
                { key: 'ueber-uns', label: 'Über uns' },
                { key: 'liefergebiet', label: 'Liefergebiet' },
                { key: 'kontakt', label: 'Kontakt' }
              ].map((item) => (
                <button
                  key={item.key}
                  onClick={() => {
                    setActiveTab(item.key as any);
                    const el = document.getElementById(`${item.key}-section`);
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className={`relative py-2 transition-colors ${
                    activeTab === item.key 
                      ? 'text-[#4A5D4E] font-semibold' 
                      : 'text-[#6B665F] hover:text-[#4A5D4E]'
                  }`}
                >
                  {item.label}
                  {activeTab === item.key && (
                    <motion.div 
                      layoutId="navUnderline" 
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#8C7B67]" 
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </button>
              ))}
            </nav>

            {/* Quick Actions (Cart & Phone) */}
            <div className="flex items-center space-x-4">
              <a 
                href="tel:+49766599014" 
                className="hidden lg:flex items-center space-x-2 text-xs font-semibold text-[#4A5D4E] bg-[#FAF9F6] border border-[#4A5D4E]/20 px-3 py-1.5 rounded-full hover:bg-[#E6E2DA] transition-colors"
              >
                <Phone className="h-3.5 w-3.5 text-[#8C7B67]" />
                <span>07665 / 990 14</span>
              </a>

              {/* Cart Button */}
              <button 
                onClick={() => {
                  setActiveTab('sortiment');
                  const el = document.getElementById('sortiment-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="relative p-2.5 rounded-full bg-[#4A5D4E] text-[#FAF9F6] hover:bg-[#4A5D4E]/90 shadow-sm transition-all flex items-center space-x-1.5"
                id="cart-indicator"
              >
                <ShoppingBag className="h-4.5 w-4.5" />
                {cartSummary.itemsCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#8C7B67] text-[10px] font-bold text-[#4A5D4E] px-1 animate-pulse">
                    {cartSummary.itemsCount}
                  </span>
                )}
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* 2. Feedback Panel for the User & Developer (Refactoring Collaboration Tool) */}
      <section className="bg-gradient-to-r from-[#4A5D4E] to-[#3D4B3F] text-[#FAF9F6] py-4 px-4 shadow-inner relative overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 z-10 relative">
          <div className="flex items-start space-x-3">
            <span className="bg-[#8C7B67] text-[#4A5D4E] text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wider mt-0.5">
              Refactoring Portal
            </span>
            <div>
              <h4 className="font-serif font-semibold text-base">Helfen Sie mit beim Wiederaufbau!</h4>
              <p className="text-xs text-[#E6E2DA] max-w-xl">
                Dies ist ein interaktiver Design-Entwurf basierend auf dem Stil von <span className="font-semibold underline">tinas-getraenke.de</span>. Lassen Sie uns die Seite perfektionieren! Teilen Sie mir Ihre spezifischen Wünsche mit.
              </p>
            </div>
          </div>
          
          <button 
            onClick={() => {
              const el = document.getElementById('feedback-form-section');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className="text-xs font-semibold bg-[#FAF9F6] text-[#4A5D4E] hover:bg-[#8C7B67] hover:text-[#4A5D4E] px-4 py-2 rounded-full transition-all shadow-md flex items-center space-x-2 shrink-0"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Wünsche & Feedback senden</span>
          </button>
        </div>
        {/* Background micro grid line effect */}
        <div className="absolute inset-0 opacity-5 pointer-events-none bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px]" />
      </section>

      {/* 3. Hero Section */}
      <section id="home-section" className="relative min-h-[90vh] flex items-center justify-center overflow-hidden py-12">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1543007630-9710e4a00a20?auto=format&fit=crop&q=80&w=1600" 
            alt="Drinks selection" 
            className="w-full h-full object-cover opacity-15"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#FAF9F6]/40 to-[#FAF9F6]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Headline and text */}
            <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
              
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="inline-flex items-center space-x-2 bg-[#4A5D4E]/5 border border-[#4A5D4E]/10 px-4 py-1.5 rounded-full text-xs font-semibold text-[#4A5D4E]"
              >
                <Award className="h-3.5 w-3.5 text-[#8C7B67]" />
                <span>Ihr persönlicher Getränke-Kurier seit über 30 Jahren</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-[#4A5D4E] leading-[1.1] tracking-tight"
              >
                Getränke bestellen.<br />
                <span className="text-serif italic text-[#8C7B67]">Stressfrei</span> zurücklehnen.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.2 }}
                className="text-[#6B665F] text-base sm:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed"
              >
                Schluss mit Kistenschleppen und Pfand-Chaos! Wir liefern Ihre Lieblingsgetränke direkt zu Ihnen nach Hause, ins Büro oder für Ihre nächste Feier in Freiburg, Gottenheim und Umgebung – zuverlässig, pünktlich und mit exzellentem Service.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3 }}
                className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
              >
                <button
                  onClick={() => {
                    const el = document.getElementById('sortiment-section');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="w-full sm:w-auto px-8 py-4 bg-[#4A5D4E] text-[#FAF9F6] font-semibold rounded-full hover:bg-[#3D4B3F] transition-all shadow-md hover:shadow-lg flex items-center justify-center space-x-2 group"
                >
                  <span>Sortiment durchstöbern</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => {
                    const el = document.getElementById('kalkulator-section');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="w-full sm:w-auto px-8 py-4 bg-white border border-[#E6E2DA] text-[#4A5D4E] font-semibold rounded-full hover:bg-[#E6E2DA] hover:border-transparent transition-all flex items-center justify-center space-x-2"
                >
                  <span>Kisten-Kalkulator</span>
                </button>
              </motion.div>

              {/* USP Row */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="grid grid-cols-3 gap-4 pt-6 border-t border-[#E6E2DA] max-w-md mx-auto lg:mx-0"
              >
                <div className="text-center lg:text-left">
                  <span className="block font-serif text-lg font-bold text-[#4A5D4E]">24h</span>
                  <span className="text-[11px] text-[#6B665F] uppercase tracking-wider font-semibold">Lieferzeit</span>
                </div>
                <div className="text-center lg:text-left">
                  <span className="block font-serif text-lg font-bold text-[#4A5D4E]">{BEVERAGE_ITEMS.length}+</span>
                  <span className="text-[11px] text-[#6B665F] uppercase tracking-wider font-semibold">Premium Produkte</span>
                </div>
                <div className="text-center lg:text-left">
                  <span className="block font-serif text-lg font-bold text-[#4A5D4E]">Kostenlos</span>
                  <span className="text-[11px] text-[#6B665F] uppercase tracking-wider font-semibold">Ab 30€ Wert</span>
                </div>
              </motion.div>

            </div>

            {/* Right Column: PLZ Checker card & beautiful promo */}
            <div className="lg:col-span-5">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6 }}
                className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-[#E6E2DA]/40 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 h-24 w-24 bg-[#8C7B67]/5 rounded-bl-full pointer-events-none" />
                
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#4A5D4E] mb-2 flex items-center space-x-2">
                  <MapPin className="h-5 w-5 text-[#8C7B67]" />
                  <span>Liefergebiet prüfen</span>
                </h3>
                <p className="text-xs text-[#6B665F] mb-6">
                  Wir liefern in Gottenheim, Freiburg und der gesamten Umgebung direkt an Ihre Wohnungstür oder ins Büro. Geben Sie Ihre Postleitzahl ein, um Liefertage und Mindestbestellwert zu erfahren.
                </p>

                <form onSubmit={handleCheckPlz} className="space-y-4">
                  <div className="relative">
                    <input 
                      type="text" 
                      maxLength={5}
                      placeholder="z.B. 79288" 
                      value={plzQuery}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '');
                        setPlzQuery(val);
                      }}
                      className="w-full px-5 py-3.5 bg-[#FAF9F6] border border-[#E6E2DA] rounded-2xl text-sm font-semibold tracking-wider placeholder:text-[#A6A098] focus:outline-none focus:border-[#4A5D4E] transition-all"
                    />
                    <button 
                      type="submit"
                      disabled={plzQuery.length < 5}
                      className="absolute right-2.5 top-2.5 h-10 px-4 bg-[#4A5D4E] text-[#FAF9F6] rounded-xl text-xs font-semibold hover:bg-[#3D4B3F] disabled:opacity-45 disabled:pointer-events-none transition-all"
                    >
                      Prüfen
                    </button>
                  </div>
                </form>

                <AnimatePresence mode="wait">
                  {hasCheckedPlz && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="mt-6 pt-6 border-t border-[#E6E2DA]"
                    >
                      {plzResult ? (
                        <div className="bg-[#4A5D4E]/5 border border-[#4A5D4E]/10 p-4 rounded-2xl space-y-3">
                          <div className="flex items-start space-x-3">
                            <CheckCircle className="h-5 w-5 text-[#4A5D4E] mt-0.5 shrink-0" />
                            <div>
                              <p className="text-sm font-bold text-[#4A5D4E]">Wunderbar! Wir liefern zu Ihnen.</p>
                              <p className="text-xs text-[#6B665F] mt-0.5">Bereich: <span className="font-semibold">{plzResult.city}</span></p>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-3 pt-2 text-[11px] text-[#6B665F]">
                            <div className="bg-white p-2.5 rounded-xl border border-[#E6E2DA]/50">
                              <span className="block text-[#A6A098] uppercase tracking-wider font-semibold">Mindestbestellwert</span>
                              <span className="font-bold text-[#4A5D4E] text-xs">{plzResult.minOrder} €</span>
                            </div>
                            <div className="bg-white p-2.5 rounded-xl border border-[#E6E2DA]/50">
                              <span className="block text-[#A6A098] uppercase tracking-wider font-semibold">Liefergebühr</span>
                              <span className="font-bold text-[#4A5D4E] text-xs">
                                {plzResult.deliveryFee === 0 ? 'Kostenlos' : `${plzResult.deliveryFee.toFixed(2)} €`}
                              </span>
                            </div>
                          </div>

                          <div className="text-[11px] bg-white p-2.5 rounded-xl border border-[#E6E2DA]/50 flex items-center space-x-2">
                            <Clock className="h-3.5 w-3.5 text-[#8C7B67]" />
                            <span>
                              Liefertage: <span className="font-semibold text-[#4A5D4E]">{plzResult.days.join(', ')}</span>
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-red-50 border border-red-200/50 p-4 rounded-2xl space-y-2">
                          <p className="text-sm font-bold text-red-800">PLZ liegt knapp außerhalb unserer Standard-Zone.</p>
                          <p className="text-xs text-red-700">
                            Wir möchten Sie trotzdem gerne beliefern! Nutzen Sie unser Kontaktformular oder rufen Sie uns an unter <strong>07665 / 990 14</strong>, um eine Sonderlieferung abzustimmen.
                          </p>
                          <button
                            onClick={() => {
                              setInquiryMessage(`Hallo Tina,\nich würde mich für Lieferungen in das Gebiet mit der PLZ ${plzQuery} interessieren. Beliefern Sie diesen Bereich eventuell auf Anfrage?`);
                              setActiveTab('kontakt');
                              const el = document.getElementById('kontakt-section');
                              if (el) el.scrollIntoView({ behavior: 'smooth' });
                            }}
                            className="text-xs font-semibold text-[#4A5D4E] underline flex items-center space-x-1 hover:text-[#3D4B3F]"
                          >
                            <span>Direkte Anfrage starten</span>
                            <ChevronRight className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Micro Tip */}
                <div className="mt-5 flex items-center space-x-2 text-[10px] text-[#A6A098] bg-[#FAF9F6] p-2 rounded-lg">
                  <Info className="h-3 w-3 text-[#4A5D4E] shrink-0" />
                  <span>Testen Sie PLZ-Codes wie <strong>79288</strong> (Gottenheim) oder <strong>79100</strong> (Freiburg)!</span>
                </div>

              </motion.div>
            </div>

          </div>
        </div>
      </section>

      {/* 4. Service Benefits & Process */}
      <section className="py-20 bg-white border-y border-[#E6E2DA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-[#8C7B67]">Rundum-Sorglos-Service</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#4A5D4E]">Warum Tina's Getränke?</h2>
            <p className="text-sm text-[#6B665F]">
              Wir glauben an Kundennähe, Zuverlässigkeit und einen persönlichen, unkomplizierten Ablauf bei jeder Kiste.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            <div className="bg-[#FAF9F6] p-8 rounded-2xl border border-[#E6E2DA]/50 hover:shadow-md transition-all space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-[#4A5D4E]/5 flex items-center justify-center text-[#4A5D4E]">
                <Truck className="h-6 w-6 text-[#8C7B67]" />
              </div>
              <h3 className="font-serif text-lg font-bold text-[#4A5D4E]">Bequeme Lieferung bis zur Tür</h3>
              <p className="text-xs text-[#6B665F] leading-relaxed">
                Ob 3. Stock Altbau ohne Fahrstuhl oder Keller – wir schleppen Ihre Kisten an die gewünschte Stelle. Sie sparen Ihre Kräfte für die schönen Dinge des Lebens.
              </p>
            </div>

            <div className="bg-[#FAF9F6] p-8 rounded-2xl border border-[#E6E2DA]/50 hover:shadow-md transition-all space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-[#4A5D4E]/5 flex items-center justify-center text-[#4A5D4E]">
                <RefreshCw className="h-6 w-6 text-[#8C7B67]" />
              </div>
              <h3 className="font-serif text-lg font-bold text-[#4A5D4E]">Unkomplizierte Pfandverrechnung</h3>
              <p className="text-xs text-[#6B665F] leading-relaxed">
                Wir nehmen Ihr Leergut direkt bei der Lieferung wieder mit und verrechnen den Pfandbetrag sofort bar oder direkt mit Ihrer aktuellen Bestellung. Kein Sortieren nötig!
              </p>
            </div>

            <div className="bg-[#FAF9F6] p-8 rounded-2xl border border-[#E6E2DA]/50 hover:shadow-md transition-all space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-[#4A5D4E]/5 flex items-center justify-center text-[#4A5D4E]">
                <Calendar className="h-6 w-6 text-[#8C7B67]" />
              </div>
              <h3 className="font-serif text-lg font-bold text-[#4A5D4E]">Event & Kommission</h3>
              <p className="text-xs text-[#6B665F] leading-relaxed">
                Große Party geplant? Wir liefern auf Kommission (Kauf auf Rechnung, ungeöffnete Kisten nehmen wir komplett zurück) und stellen Leih-Equipment wie Zapfanlagen bereit.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* 5. Sortiment Showcase Section */}
      <section id="sortiment-section" className="py-20 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-3 max-w-lg">
              <span className="text-xs font-bold uppercase tracking-widest text-[#8C7B67]">Premium Auswahl</span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#4A5D4E]">Unser Sortiment</h2>
              <p className="text-sm text-[#6B665F]">
                Erkunden Sie unsere sorgfältig zusammengestellte Getränkeauswahl. Erstellen Sie direkt Ihre Lieferliste und fordern Sie sie an!
              </p>
            </div>

            {/* Price sort drop down */}
            <div className="flex items-center space-x-3 shrink-0">
              <SlidersHorizontal className="h-4 w-4 text-[#6B665F]" />
              <select
                value={priceSort}
                onChange={(e) => setPriceSort(e.target.value as any)}
                className="bg-white border border-[#E6E2DA] px-3 py-1.5 rounded-lg text-xs font-medium text-[#4A5D4E] focus:outline-none"
              >
                <option value="default">Sortieren nach</option>
                <option value="asc">Preis aufsteigend</option>
                <option value="desc">Preis absteigend</option>
              </select>

              <label className="flex items-center space-x-2 text-xs font-semibold cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={regionalOnly}
                  onChange={() => setRegionalOnly(!regionalOnly)}
                  className="rounded border-[#E6E2DA] text-[#4A5D4E] focus:ring-[#4A5D4E] h-3.5 w-3.5"
                />
                <span className="text-[#4A5D4E]">Nur Regional</span>
              </label>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 mb-8 border-b border-[#E6E2DA] pb-4">
            {[
              { key: 'all', label: 'Alle Getränke' },
              { key: 'wasser', label: 'Mineralwasser' },
              { key: 'bier', label: 'Biere & Alster' },
              { key: 'softdrinks', label: 'Softdrinks & Limo' },
              { key: 'saft', label: 'Säfte & Schorlen' },
              { key: 'wein', label: 'Weine & Sekt' }
            ].map((cat) => (
              <button
                key={cat.key}
                onClick={() => setSelectedCategory(cat.key as any)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  selectedCategory === cat.key 
                    ? 'bg-[#4A5D4E] text-[#FAF9F6]' 
                    : 'bg-white text-[#6B665F] border border-[#E6E2DA]/60 hover:border-[#4A5D4E]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Main Side: Drink Grid */}
            <div className="lg:col-span-8">
              {filteredDrinks.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-3xl border border-[#E6E2DA] space-y-3">
                  <p className="font-serif text-lg text-[#4A5D4E] font-semibold">Keine Getränke gefunden.</p>
                  <p className="text-xs text-[#6B665F] max-w-sm mx-auto">
                    Versuchen Sie Ihre Filter anzupassen oder suchen Sie nach einem anderen Begriff.
                  </p>
                  <button 
                    onClick={() => { setSelectedCategory('all'); setSearchQuery(''); setRegionalOnly(false); }}
                    className="text-xs font-bold text-[#4A5D4E] underline"
                  >
                    Filter zurücksetzen
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {filteredDrinks.map((drink) => {
                    const quantity = cart[drink.id] || 0;
                    return (
                      <motion.div
                        key={drink.id}
                        layout
                        className="bg-white rounded-2xl border border-[#E6E2DA]/50 overflow-hidden hover:shadow-md transition-all flex flex-col justify-between"
                      >
                        <div>
                          {/* Image & Badges */}
                          <div className="h-44 relative bg-[#FAF9F6] overflow-hidden">
                            <img 
                              src={drink.image} 
                              alt={drink.name} 
                              className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                            />
                            {drink.regional && (
                              <span className="absolute top-3 left-3 bg-[#4A5D4E] text-[#FAF9F6] text-[9px] uppercase tracking-wider font-bold px-2 py-1 rounded-md">
                                Regional
                              </span>
                            )}
                            <span className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm text-[#4A5D4E] text-[10px] font-bold px-2 py-1 rounded-md">
                              {drink.size}
                            </span>
                          </div>

                          {/* Content */}
                          <div className="p-4 space-y-1.5">
                            <span className="text-[10px] uppercase tracking-wider font-semibold text-[#8C7B67]">
                              {drink.brand}
                            </span>
                            <h3 className="font-serif font-bold text-base text-[#4A5D4E] leading-tight">
                              {drink.name}
                            </h3>
                            <p className="text-[11px] text-[#6B665F] line-clamp-2 leading-relaxed">
                              {drink.description}
                            </p>
                          </div>
                        </div>

                        {/* Price and Cart controls */}
                        <div className="p-4 pt-0 border-t border-[#E6E2DA]/30 mt-3 flex items-center justify-between">
                          <div>
                            <span className="block text-sm font-bold text-[#4A5D4E]">
                              {drink.price.toFixed(2)} €
                            </span>
                            <span className="text-[9px] text-[#A6A098]">
                              + {drink.pfand.toFixed(2)} € Pfand
                            </span>
                          </div>

                          {quantity > 0 ? (
                            <div className="flex items-center space-x-2 bg-[#FAF9F6] rounded-lg p-1 border border-[#E6E2DA]">
                              <button 
                                onClick={() => removeFromCart(drink.id)}
                                className="p-1 text-[#4A5D4E] hover:bg-white rounded-md transition-colors"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="text-xs font-bold text-[#4A5D4E] px-2 min-w-[16px] text-center">
                                {quantity}
                              </span>
                              <button 
                                onClick={() => addToCart(drink.id)}
                                className="p-1 text-[#4A5D4E] hover:bg-white rounded-md transition-colors"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => addToCart(drink.id)}
                              className="px-3.5 py-1.5 bg-[#FAF9F6] border border-[#E6E2DA] text-[#4A5D4E] hover:bg-[#4A5D4E] hover:text-[#FAF9F6] hover:border-transparent rounded-xl text-xs font-bold transition-all"
                            >
                              Hinzufügen
                            </button>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Side: Interactive "Lieferliste" (The Cart) */}
            <div className="lg:col-span-4 lg:sticky lg:top-24">
              <div className="bg-white rounded-3xl p-6 border border-[#E6E2DA] shadow-sm space-y-6">
                
                <div className="flex items-center justify-between pb-4 border-b border-[#E6E2DA]">
                  <h3 className="font-serif text-lg font-bold text-[#4A5D4E] flex items-center space-x-2">
                    <ShoppingBag className="h-5 w-5 text-[#8C7B67]" />
                    <span>Meine Lieferliste</span>
                  </h3>
                  {cartSummary.itemsCount > 0 && (
                    <button 
                      onClick={() => setCart({})}
                      className="text-[10px] font-bold text-red-600 hover:underline flex items-center space-x-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Leeren</span>
                    </button>
                  )}
                </div>

                {cartSummary.itemsCount === 0 ? (
                  <div className="text-center py-12 space-y-3">
                    <div className="h-10 w-10 rounded-full bg-[#FAF9F6] flex items-center justify-center mx-auto text-[#A6A098]">
                      <ShoppingBag className="h-5 w-5" />
                    </div>
                    <p className="text-xs font-medium text-[#6B665F] max-w-[200px] mx-auto leading-relaxed">
                      Wählen Sie Getränke aus unserem Sortiment, um sie auf Ihre Bestellliste zu setzen.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Cart Items List */}
                    <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                      {Object.entries(cart).map(([id, qty]) => {
                        const drink = BEVERAGE_ITEMS.find(item => item.id === id);
                        if (!drink) return null;
                        return (
                          <div key={id} className="flex items-center justify-between text-xs pb-3 border-b border-[#FAF9F6]">
                            <div className="space-y-0.5">
                              <span className="font-bold text-[#4A5D4E] line-clamp-1">{drink.name}</span>
                              <span className="block text-[10px] text-[#A6A098]">{drink.size} | {drink.price.toFixed(2)}€</span>
                            </div>
                            
                            <div className="flex items-center space-x-2.5 shrink-0 ml-2">
                              <div className="flex items-center space-x-1 bg-[#FAF9F6] rounded-md p-0.5 border border-[#E6E2DA]/50">
                                <button onClick={() => removeFromCart(id)} className="p-0.5 hover:bg-white rounded"><Minus className="h-3 w-3" /></button>
                                <span className="font-semibold px-1.5 text-[10px]">{qty}</span>
                                <button onClick={() => addToCart(id)} className="p-0.5 hover:bg-white rounded"><Plus className="h-3 w-3" /></button>
                              </div>
                              <button onClick={() => deleteFromCart(id)} className="text-[#A6A098] hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Cost Breakdown */}
                    <div className="bg-[#FAF9F6] p-4 rounded-2xl border border-[#E6E2DA]/40 space-y-2.5 text-xs">
                      <div className="flex justify-between text-[#6B665F]">
                        <span>Getränke Netto</span>
                        <span className="font-semibold">{cartSummary.drinksTotal.toFixed(2)} €</span>
                      </div>
                      <div className="flex justify-between text-[#6B665F]">
                        <span>Pfand-Beitrag</span>
                        <span className="font-semibold">{cartSummary.pfandTotal.toFixed(2)} €</span>
                      </div>
                      <div className="flex justify-between text-[#6B665F]">
                        <span>Versand/Kuriergebühr</span>
                        <span className="font-semibold">
                          {cartSummary.deliveryCharge === 0 ? 'Kostenlos' : `${cartSummary.deliveryCharge.toFixed(2)} €`}
                        </span>
                      </div>

                      {/* Delivery minimum value logic notification */}
                      {!cartSummary.isDeliveryFree && (
                        <div className="text-[10px] bg-amber-50 border border-amber-200 p-2.5 rounded-xl text-amber-800 leading-normal mt-2">
                          Noch <strong>{(30 - cartSummary.subtotal).toFixed(2)} €</strong> für kostenlose Lieferung!
                        </div>
                      )}

                      <div className="flex justify-between text-sm font-bold text-[#4A5D4E] pt-2 border-t border-[#E6E2DA]">
                        <span>Gesamt-Preis</span>
                        <span>{cartSummary.total.toFixed(2)} €</span>
                      </div>
                    </div>

                    {/* Pre-fill Inquiry CTA */}
                    <button
                      onClick={() => {
                        let text = `Hallo Tina,\nich möchte folgende Getränke anfragen:\n`;
                        Object.entries(cart).forEach(([id, qty]) => {
                          const drink = BEVERAGE_ITEMS.find(item => item.id === id);
                          if (drink) {
                            text += `- ${qty}x ${drink.name} (${drink.size})\n`;
                          }
                        });
                        text += `\nGesamtwert Getränke+Pfand: ca. ${cartSummary.total} €.\nBitte rufen Sie mich zwecks Liefertermin zurück!`;
                        setInquiryMessage(text);
                        setActiveTab('kontakt');
                        const el = document.getElementById('kontakt-section');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="w-full py-3 bg-[#4A5D4E] text-[#FAF9F6] hover:bg-[#3D4B3F] text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center space-x-2"
                    >
                      <span>Liste anfragen</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </>
                )}

              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 6. Event Crate Calculator Section (Kisten-Kalkulator) */}
      <section id="kalkulator-section" className="py-20 bg-white border-y border-[#E6E2DA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Side: Calculations controls */}
            <div className="lg:col-span-6 space-y-6">
              <span className="text-xs font-bold uppercase tracking-widest text-[#8C7B67]">Mengen-Planer</span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#4A5D4E]">Unser Kisten-Kalkulator</h2>
              <p className="text-sm text-[#6B665F] leading-relaxed">
                Planen Sie eine private Feier oder ein großes Firmenfest? Mit unserem Kalkulator ermitteln Sie ganz unkompliziert, wie viele Kisten Sie im Schnitt benötigen. So geht Ihnen garantiert nie der Durst aus!
              </p>

              {/* Selection inputs */}
              <div className="space-y-4 pt-4">
                
                {/* Event Type */}
                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-[#4A5D4E]">Anlass / Feierlichkeit</span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { key: 'birthday', label: 'Geburtstag' },
                      { key: 'office', label: 'Büro-Bedarf' },
                      { key: 'garden', label: 'Gartenparty' },
                      { key: 'dinner', label: 'Abendessen' }
                    ].map((e) => (
                      <button
                        key={e.key}
                        type="button"
                        onClick={() => setEventType(e.key as any)}
                        className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                          eventType === e.key 
                            ? 'bg-[#4A5D4E] text-[#FAF9F6] border-transparent' 
                            : 'bg-white text-[#6B665F] border-[#E6E2DA] hover:border-[#4A5D4E]'
                        }`}
                      >
                        {e.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Guest Count Slider */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-[#4A5D4E]">Personenanzahl</span>
                    <span className="font-bold text-[#4A5D4E]">{guestCount} Gäste</span>
                  </div>
                  <input 
                    type="range" 
                    min={5} 
                    max={150} 
                    step={5}
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    className="w-full accent-[#4A5D4E] h-2 bg-[#FAF9F6] rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-[#A6A098]">
                    <span>5 Personen</span>
                    <span>150 Personen</span>
                  </div>
                </div>

                {/* Duration Slider */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-[#4A5D4E]">Dauer der Feier</span>
                    <span className="font-bold text-[#4A5D4E]">{durationHours} Stunden</span>
                  </div>
                  <input 
                    type="range" 
                    min={2} 
                    max={12} 
                    step={1}
                    value={durationHours}
                    onChange={(e) => setDurationHours(Number(e.target.value))}
                    className="w-full accent-[#4A5D4E] h-2 bg-[#FAF9F6] rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-[#A6A098]">
                    <span>2 Std.</span>
                    <span>12 Std.</span>
                  </div>
                </div>

              </div>

            </div>

            {/* Right Side: Recommendation Result Card */}
            <div className="lg:col-span-6">
              <div className="bg-[#FAF9F6] rounded-3xl p-6 sm:p-8 border border-[#E6E2DA] shadow-sm space-y-6">
                <div className="text-center pb-4 border-b border-[#E6E2DA]">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-[#8C7B67]">Unsere Empfehlung</span>
                  <p className="font-serif text-2xl font-bold text-[#4A5D4E] mt-1">
                    Ca. {calculatedRecommendation.totalCrates} Getränke-Kisten
                  </p>
                  <p className="text-[10px] text-[#6B665F] mt-1">
                    Ideal kalkuliert für {guestCount} Personen über {durationHours} Stunden.
                  </p>
                </div>

                {/* Grid display */}
                <div className="grid grid-cols-2 gap-3">
                  
                  <div className="bg-white p-4 rounded-xl border border-[#E6E2DA]/40 flex items-center justify-between">
                    <div>
                      <span className="block text-[#A6A098] text-[9px] uppercase tracking-wider font-bold">Wasser</span>
                      <span className="font-serif font-bold text-lg text-[#4A5D4E]">{calculatedRecommendation.waterCrates}</span>
                    </div>
                    <span className="text-xs text-[#6B665F]">Kisten</span>
                  </div>

                  {calculatedRecommendation.beerCrates > 0 && (
                    <div className="bg-white p-4 rounded-xl border border-[#E6E2DA]/40 flex items-center justify-between">
                      <div>
                        <span className="block text-[#A6A098] text-[9px] uppercase tracking-wider font-bold">Bier / Radler</span>
                        <span className="font-serif font-bold text-lg text-[#4A5D4E]">{calculatedRecommendation.beerCrates}</span>
                      </div>
                      <span className="text-xs text-[#6B665F]">Kisten</span>
                    </div>
                  )}

                  {calculatedRecommendation.softCrates > 0 && (
                    <div className="bg-white p-4 rounded-xl border border-[#E6E2DA]/40 flex items-center justify-between">
                      <div>
                        <span className="block text-[#A6A098] text-[9px] uppercase tracking-wider font-bold">Softdrinks</span>
                        <span className="font-serif font-bold text-lg text-[#4A5D4E]">{calculatedRecommendation.softCrates}</span>
                      </div>
                      <span className="text-xs text-[#6B665F]">Kisten</span>
                    </div>
                  )}

                  {calculatedRecommendation.juiceCrates > 0 && (
                    <div className="bg-white p-4 rounded-xl border border-[#E6E2DA]/40 flex items-center justify-between">
                      <div>
                        <span className="block text-[#A6A098] text-[9px] uppercase tracking-wider font-bold">Säfte</span>
                        <span className="font-serif font-bold text-lg text-[#4A5D4E]">{calculatedRecommendation.juiceCrates}</span>
                      </div>
                      <span className="text-xs text-[#6B665F]">Kisten</span>
                    </div>
                  )}

                  {calculatedRecommendation.wineCrates > 0 && (
                    <div className="bg-white p-4 rounded-xl border border-[#E6E2DA]/40 flex items-center justify-between">
                      <div>
                        <span className="block text-[#A6A098] text-[9px] uppercase tracking-wider font-bold">Wein / Sekt</span>
                        <span className="font-serif font-bold text-lg text-[#4A5D4E]">{calculatedRecommendation.wineCrates}</span>
                      </div>
                      <span className="text-xs text-[#6B665F]">Kisten</span>
                    </div>
                  )}

                </div>

                <div className="bg-white p-3.5 rounded-xl border border-[#E6E2DA]/50 flex items-start space-x-2 text-[10px] text-[#6B665F] leading-relaxed">
                  <CheckCircle className="h-4 w-4 text-[#4A5D4E] mt-0.5 shrink-0" />
                  <span>
                    <strong>Lieferung auf Kommission:</strong> Sie können ungeöffnete Kisten komplett wieder an uns zurückgeben. Sie zahlen nur das, was auch wirklich getrunken wurde!
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={addRecommendationToCart}
                    className="py-3 bg-white border border-[#E6E2DA] text-[#4A5D4E] hover:bg-[#E6E2DA] rounded-xl text-xs font-bold transition-all"
                  >
                    In die Bestellliste laden
                  </button>
                  <button
                    onClick={applyRecommendationToInquiry}
                    className="py-3 bg-[#4A5D4E] text-[#FAF9F6] hover:bg-[#3D4B3F] rounded-xl text-xs font-bold transition-all shadow-sm"
                  >
                    Unverbindlich anfragen
                  </button>
                </div>

              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 7. Über Uns Section with Timeline */}
      <section id="ueber-uns-section" className="py-20 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Column 1: Image & Highlight */}
            <div className="lg:col-span-5 relative">
              <div className="rounded-3xl overflow-hidden aspect-[4/5] shadow-lg">
                <img 
                  src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=600" 
                  alt="Tina working in shop" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -right-6 bg-[#4A5D4E] text-[#FAF9F6] p-6 rounded-2xl max-w-xs shadow-xl space-y-3 flex flex-col items-start">
                <div className="bg-[#FAF9F6] rounded-xl p-1.5 self-start shadow-sm">
                  <img 
                    src="https://www.tinas-getraenke.de/_tg/wp-content/uploads/2016/08/tina-wurm-glas-blink@2x.gif" 
                    alt="Tina's Maskottchen" 
                    className="h-10 w-auto object-contain select-none"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="space-y-1">
                  <p className="font-serif italic text-2xl font-bold text-[#8C7B67]">"Persönlich & Nah"</p>
                  <p className="text-[11px] text-[#E6E2DA] leading-relaxed">
                    "Wir liefern nicht nur Kisten, sondern ein Lächeln und ein nettes Gespräch direkt an Ihre Haustür." – Tina
                  </p>
                </div>
              </div>
            </div>

            {/* Column 2: Bio story and milestones selector */}
            <div className="lg:col-span-7 space-y-6 lg:pl-6 mt-12 lg:mt-0">
              <span className="text-xs font-bold uppercase tracking-widest text-[#8C7B67]">Unsere Geschichte</span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#4A5D4E]">Über Tina's Getränke</h2>
              
              <p className="text-xs text-[#6B665F] leading-relaxed">
                Gegründet im Jahr 1994, haben wir uns von einem Ein-Personen-Lieferbetrieb zu einem etablierten, mittelständischen Familienunternehmen in Gottenheim entwickelt. Trotz unseres Wachstums haben wir unsere ursprünglichen Prinzipien nie aus den Augen verloren: absolute Kundenorientierung, erstklassigen Service für Freiburg und die Umgebung sowie eine persönliche Beziehung zu unseren Lieferkunden.
              </p>

              <p className="text-xs text-[#6B665F] leading-relaxed">
                Nachhaltigkeit liegt uns am Herzen. Deshalb setzen wir verstärkt auf lokale Lieferanten, um CO2-Emissionen zu reduzieren, fördern Glas-Mehrwegflaschen und elektrifizieren schrittweise unsere Lieferfahrzeuge.
              </p>

              {/* Milestones selector */}
              <div className="pt-4 border-t border-[#E6E2DA]">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#4A5D4E] mb-4">Meilensteine unserer Reise</h4>
                
                <div className="flex flex-wrap gap-2 mb-6">
                  {TIMELINE_MILESTONES.map((milestone, idx) => (
                    <button
                      key={milestone.year}
                      type="button"
                      onClick={() => setSelectedMilestone(idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        selectedMilestone === idx 
                          ? 'bg-[#4A5D4E] text-[#FAF9F6]' 
                          : 'bg-white text-[#6B665F] border border-[#E6E2DA]'
                      }`}
                    >
                      {milestone.year}
                    </button>
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedMilestone}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    className="bg-white p-5 rounded-2xl border border-[#E6E2DA] space-y-2"
                  >
                    <h4 className="font-serif font-bold text-base text-[#4A5D4E]">
                      {TIMELINE_MILESTONES[selectedMilestone].title}
                    </h4>
                    <p className="text-xs text-[#6B665F] leading-relaxed">
                      {TIMELINE_MILESTONES[selectedMilestone].description}
                    </p>
                  </motion.div>
                </AnimatePresence>

              </div>

            </div>

          </div>

        </div>
      </section>

      {/* 8. Contact & Order Inquiry Form Section */}
      <section id="kontakt-section" className="py-20 bg-white border-t border-[#E6E2DA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* Contact details list */}
            <div className="lg:col-span-5 space-y-8">
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-widest text-[#8C7B67]">Direkter Draht</span>
                <h2 className="font-serif text-3xl font-bold text-[#4A5D4E]">Kontaktieren Sie uns</h2>
                <p className="text-xs text-[#6B665F] leading-relaxed">
                  Haben Sie Fragen zu Ihrer Lieferung, planen Sie ein Event, möchten Sie ein maßgeschneidertes Firmen-Angebot oder haben eine PLZ, die außerhalb unserer Lieferzone liegt? Melden Sie sich!
                </p>
              </div>

              {/* Contact Information list */}
              <div className="space-y-4">
                
                <div className="flex items-start space-x-3.5">
                  <div className="h-9 w-9 rounded-full bg-[#4A5D4E]/5 flex items-center justify-center text-[#4A5D4E] shrink-0">
                    <Phone className="h-4 w-4 text-[#8C7B67]" />
                  </div>
                  <div>
                    <span className="block text-[10px] text-[#A6A098] uppercase tracking-wider font-semibold">Telefon</span>
                    <a href="tel:+49766599014" className="text-xs font-bold text-[#4A5D4E] hover:underline">07665 / 990 14</a>
                    <span className="block text-[9px] text-[#6B665F] mt-0.5">Erreichbar Mo–Fr: 08:00 – 18:00 Uhr | Sa: 09:00 – 14:00 Uhr</span>
                  </div>
                </div>

                <div className="flex items-start space-x-3.5">
                  <div className="h-9 w-9 rounded-full bg-[#4A5D4E]/5 flex items-center justify-center text-[#4A5D4E] shrink-0">
                    <Mail className="h-4 w-4 text-[#8C7B67]" />
                  </div>
                  <div>
                    <span className="block text-[10px] text-[#A6A098] uppercase tracking-wider font-semibold">E-Mail</span>
                    <a href="mailto:info@tinas-getraenke.de" className="text-xs font-bold text-[#4A5D4E] hover:underline">info@tinas-getraenke.de</a>
                  </div>
                </div>

                <div className="flex items-start space-x-3.5">
                  <div className="h-9 w-9 rounded-full bg-[#4A5D4E]/5 flex items-center justify-center text-[#4A5D4E] shrink-0">
                    <MapPin className="h-4 w-4 text-[#8C7B67]" />
                  </div>
                  <div>
                    <span className="block text-[10px] text-[#A6A098] uppercase tracking-wider font-semibold">Betriebshof & Lager</span>
                    <span className="text-xs font-bold text-[#4A5D4E]">Tina's Getränkeservice</span>
                    <span className="block text-[10px] text-[#6B665F] mt-0.5">Schulstraße 3, 79288 Gottenheim</span>
                  </div>
                </div>

              </div>

              {/* FAQ Micro Accordion */}
              <div className="pt-6 border-t border-[#E6E2DA] space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#4A5D4E]">Häufig gestellte Fragen</h4>
                
                <div className="p-3 bg-[#FAF9F6] rounded-xl text-xs space-y-1">
                  <p className="font-bold text-[#4A5D4E]">Gibt es einen Mindestbestellwert?</p>
                  <p className="text-[11px] text-[#6B665F]">Ja, je nach Postleitzahl liegt dieser zwischen 15 und 25 Euro Getränkewert.</p>
                </div>

                <div className="p-3 bg-[#FAF9F6] rounded-xl text-xs space-y-1">
                  <p className="font-bold text-[#4A5D4E]">Wie läuft das mit der Pfandrückgabe?</p>
                  <p className="text-[11px] text-[#6B665F]">Wir zählen das Leergut direkt bei Übergabe und ziehen den Betrag direkt von Ihrer aktuellen Rechnung ab.</p>
                </div>
              </div>

            </div>

            {/* Inquiry Form */}
            <div className="lg:col-span-7">
              <div className="bg-[#FAF9F6] rounded-3xl p-6 sm:p-8 border border-[#E6E2DA] shadow-sm">
                
                {inquirySubmitted ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-12 space-y-4"
                  >
                    <div className="h-16 w-16 bg-[#4A5D4E] text-[#FAF9F6] rounded-full flex items-center justify-center mx-auto shadow-md">
                      <CheckCircle className="h-8 w-8 text-[#8C7B67]" />
                    </div>
                    <h3 className="font-serif text-2xl font-bold text-[#4A5D4E]">Anfrage erfolgreich übermittelt!</h3>
                    <p className="text-xs text-[#6B665F] max-w-sm mx-auto leading-relaxed">
                      Vielen Dank, <strong>{inquiryName}</strong>. Wir haben Ihre Anfrage erhalten. Ein Mitarbeiter unseres Teams (oder Tina persönlich!) wird sich innerhalb der nächsten 2 Stunden bei Ihnen unter <strong>{inquiryEmail}</strong> oder telefonisch melden.
                    </p>
                    <button
                      onClick={() => {
                        setInquirySubmitted(false);
                        setInquiryMessage('');
                        setCart({});
                      }}
                      className="px-6 py-2.5 bg-[#4A5D4E] text-[#FAF9F6] rounded-xl text-xs font-bold hover:bg-[#3D4B3F] transition-all"
                    >
                      Neue Anfrage senden
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleInquirySubmit} className="space-y-4">
                    <h3 className="font-serif text-xl font-bold text-[#4A5D4E] mb-2">Unverbindliche Lieferanfrage</h3>
                    <p className="text-xs text-[#6B665F] mb-4">
                      Füllen Sie das Formular aus, um uns Ihre Wünsche mitzuteilen. Wir melden uns umgehend mit einem konkreten Lieferangebot.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-[#4A5D4E] uppercase tracking-wider">Name *</label>
                        <input 
                          type="text" 
                          required
                          value={inquiryName}
                          onChange={(e) => setInquiryName(e.target.value)}
                          placeholder="Ihr Name" 
                          className="w-full px-4 py-2.5 bg-white border border-[#E6E2DA] rounded-xl text-xs focus:outline-none focus:border-[#4A5D4E] transition-all"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-[#4A5D4E] uppercase tracking-wider">E-Mail *</label>
                        <input 
                          type="email" 
                          required
                          value={inquiryEmail}
                          onChange={(e) => setInquiryEmail(e.target.value)}
                          placeholder="ihre@email.de" 
                          className="w-full px-4 py-2.5 bg-white border border-[#E6E2DA] rounded-xl text-xs focus:outline-none focus:border-[#4A5D4E] transition-all"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-[#4A5D4E] uppercase tracking-wider">Telefonnummer</label>
                        <input 
                          type="text" 
                          value={inquiryPhone}
                          onChange={(e) => setInquiryPhone(e.target.value)}
                          placeholder="z.B. 0170 1234567" 
                          className="w-full px-4 py-2.5 bg-white border border-[#E6E2DA] rounded-xl text-xs focus:outline-none focus:border-[#4A5D4E] transition-all"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-[#4A5D4E] uppercase tracking-wider">Liefer-Postleitzahl</label>
                        <input 
                          type="text" 
                          maxLength={5}
                          value={inquiryPlz}
                          onChange={(e) => setInquiryPlz(e.target.value.replace(/\D/g, ''))}
                          placeholder="z.B. 79288" 
                          className="w-full px-4 py-2.5 bg-white border border-[#E6E2DA] rounded-xl text-xs focus:outline-none focus:border-[#4A5D4E] transition-all"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-[#4A5D4E] uppercase tracking-wider">Ihre Nachricht / Getränkewünsche *</label>
                      <textarea 
                        rows={4}
                        required
                        value={inquiryMessage}
                        onChange={(e) => setInquiryMessage(e.target.value)}
                        placeholder="Listen Sie hier Ihre Wunschgetränke oder teilen Sie uns Details zu Ihrer geplanten Feier mit..." 
                        className="w-full px-4 py-2.5 bg-white border border-[#E6E2DA] rounded-xl text-xs focus:outline-none focus:border-[#4A5D4E] transition-all"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 bg-[#4A5D4E] text-[#FAF9F6] hover:bg-[#3D4B3F] rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center space-x-2"
                    >
                      <span>Senden Sie mir ein Angebot</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </form>
                )}

              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 9. REFACTORING & DESIGN FEEDBACK PORTAL FOR THE CLIENT */}
      <section id="feedback-form-section" className="py-16 bg-[#FAF9F6] border-t border-[#E6E2DA]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#E6E2DA] shadow-sm space-y-6 relative overflow-hidden">
            
            <div className="absolute top-0 right-0 p-3 bg-[#8C7B67]/10 text-[#8C7B67] rounded-bl-2xl">
              <Sparkles className="h-5 w-5 animate-spin-slow" />
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-[#8C7B67]">Feedback & Zusammenarbeit</span>
              <h2 className="font-serif text-2xl font-bold text-[#4A5D4E]">Was darf ich als nächstes einbauen?</h2>
              <p className="text-xs text-[#6B665F] leading-relaxed">
                Ich habe diesen Entwurf basierend auf dem Stil von Tinas Getränke und den Best-Practice-Kriterien einer Premium-Website erstellt. Bevor wir weitergehen, sagen Sie mir bitte, was wir anpassen oder ergänzen sollen!
              </p>
            </div>

            {feedbackSent ? (
              <div className="bg-[#4A5D4E]/5 border border-[#4A5D4E]/10 p-6 rounded-2xl text-center space-y-3">
                <ThumbsUp className="h-10 w-10 text-[#8C7B67] mx-auto" />
                <h4 className="font-serif font-bold text-lg text-[#4A5D4E]">Ausgezeichnet! Ihr Feedback ist notiert.</h4>
                <p className="text-xs text-[#6B665F] max-w-md mx-auto leading-relaxed">
                  Schreiben Sie Ihre Wünsche nun einfach in das Chatfenster von Google AI Studio, damit ich sie direkt im Code anpassen kann! Zum Beispiel: <br />
                  <span className="italic">"Ergänze das echte Sortiment..." oder "Ändere die Farben zu..." oder "Füge ein echtes Bestellformular hinzu"</span>
                </p>
                <button 
                  onClick={() => setFeedbackSent(false)} 
                  className="text-xs font-bold text-[#4A5D4E] underline"
                >
                  Nochmal bearbeiten
                </button>
              </div>
            ) : (
              <form onSubmit={handleFeedbackSubmit} className="space-y-4 pt-2">
                <div className="space-y-2">
                  <span className="block text-xs font-semibold text-[#4A5D4E]">Welchen Bereich möchten Sie anpassen?</span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { key: 'design', label: 'Farben & Design' },
                      { key: 'products', label: 'Echtes Sortiment' },
                      { key: 'features', label: 'Neue Funktionen' },
                      { key: 'content', label: 'Ueber Uns Texte' }
                    ].map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setFeedbackCategory(item.key)}
                        className={`py-2 px-3 rounded-xl text-[11px] font-semibold border transition-all ${
                          feedbackCategory === item.key 
                            ? 'bg-[#4A5D4E] text-[#FAF9F6] border-transparent' 
                            : 'bg-[#FAF9F6] text-[#6B665F] border-[#E6E2DA] hover:border-[#4A5D4E]'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#4A5D4E] uppercase tracking-wider">Ihre Anpassungswünsche</label>
                  <textarea 
                    rows={3}
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="Beschreiben Sie hier Ihre genauen Vorstellungen (z.B. 'Bitte nimm die originalen Farben rot-weiß' oder 'Ich möchte andere Weine einpflegen')..."
                    className="w-full px-4 py-2.5 bg-[#FAF9F6] border border-[#E6E2DA] rounded-xl text-xs focus:outline-none focus:border-[#4A5D4E] transition-all"
                  />
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#4A5D4E] text-[#FAF9F6] hover:bg-[#3D4B3F] text-xs font-bold rounded-xl transition-all shadow-sm"
                >
                  Wünsche speichern & fortfahren
                </button>
              </form>
            )}

            {/* Prompt suggestions card */}
            <div className="bg-[#FAF9F6] p-4 rounded-2xl border border-[#E6E2DA]/50 space-y-3">
              <span className="block text-xs font-bold text-[#4A5D4E]">
                Tipp für die Zusammenarbeit:
              </span>
              <p className="text-[11px] text-[#6B665F] leading-relaxed">
                Um die Website eins-zu-eins aufzubauen, kopieren Sie einfach Textpassagen von Ihrer alten Seite oder laden Sie Bilder hoch und senden Sie sie mir im AI Studio Chat mit Anweisungen wie:
              </p>
              <div className="bg-white p-3 rounded-xl border border-[#E6E2DA]/40 text-[10px] font-mono text-[#6B665F] space-y-1">
                <p>• "Ersetze den Text im Über-Uns-Bereich mit folgendem..."</p>
                <p>• "Füge ein Impressum mit meiner Steuernummer und Adresse ein..."</p>
                <p>• "Erstelle das Sortiment mit diesen 10 Bieren..."</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 10. Footer Section */}
      <footer className="bg-[#4A5D4E] text-[#FAF9F6] py-12 border-t border-[#4A5D4E]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center p-0.5 shadow-sm">
                <img 
                  src="https://www.tinas-getraenke.de/_tg/wp-content/uploads/2016/12/tina-logo@2x.png" 
                  alt="Tina's Logo" 
                  className="max-h-full max-w-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="font-serif text-xl font-bold tracking-tight text-[#FAF9F6]">Tina's Getränke</span>
            </div>
            <p className="text-xs text-[#E6E2DA]/80 leading-relaxed">
              Ihr zuverlässiger Getränke-Lieferservice für Haushalte, Büros und Events in Gottenheim, Freiburg im Breisgau und der gesamten Umgebung. Bequem bestellt, pünktlich geliefert, Pfand direkt verrechnet.
            </p>
            <div className="flex space-x-3 text-xs text-[#8C7B67] font-semibold">
              <span>Mo–Fr: 08:00 – 18:00</span>
              <span>•</span>
              <span>Sa: 09:00 – 14:00</span>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <h4 className="font-serif text-sm font-bold text-[#8C7B67]">Unsere Getränke</h4>
            <ul className="space-y-2 text-[#E6E2DA]/80">
              <li><button onClick={() => { setSelectedCategory('wasser'); const el = document.getElementById('sortiment-section'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }} className="hover:text-[#FAF9F6] transition-colors">Mineralwasser</button></li>
              <li><button onClick={() => { setSelectedCategory('bier'); const el = document.getElementById('sortiment-section'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }} className="hover:text-[#FAF9F6] transition-colors">Regionale Biere</button></li>
              <li><button onClick={() => { setSelectedCategory('softdrinks'); const el = document.getElementById('sortiment-section'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }} className="hover:text-[#FAF9F6] transition-colors">Erfrischende Softdrinks</button></li>
              <li><button onClick={() => { setSelectedCategory('saft'); const el = document.getElementById('sortiment-section'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }} className="hover:text-[#FAF9F6] transition-colors">Naturbelassene Säfte</button></li>
            </ul>
          </div>

          <div className="space-y-3 text-xs">
            <h4 className="font-serif text-sm font-bold text-[#8C7B67]">Kundenservice</h4>
            <ul className="space-y-2 text-[#E6E2DA]/80">
              <li><button onClick={() => { const el = document.getElementById('home-section'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }} className="hover:text-[#FAF9F6] transition-colors">Liefergebiet prüfen</button></li>
              <li><button onClick={() => { const el = document.getElementById('kalkulator-section'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }} className="hover:text-[#FAF9F6] transition-colors">Kisten-Kalkulator</button></li>
              <li><button onClick={() => { const el = document.getElementById('kontakt-section'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }} className="hover:text-[#FAF9F6] transition-colors">Lieferanfrage stellen</button></li>
              <li><a href="tel:+49766599014" className="hover:text-[#FAF9F6] transition-colors">07665 / 990 14</a></li>
            </ul>
          </div>

          <div className="space-y-3 text-xs">
            <h4 className="font-serif text-sm font-bold text-[#8C7B67]">Rechtliches</h4>
            <p className="text-[10px] text-[#E6E2DA]/70 leading-relaxed">
              Tina's Getränkeservice<br />
              Inhaberin: Tina Strecker<br />
              Ust-IdNr.: DE 142 581 927<br />
              Schulstraße 3, 79288 Gottenheim
            </p>
            <div className="flex space-x-4 pt-1 text-[10px] text-[#8C7B67] font-semibold">
              <span className="cursor-pointer hover:underline">Impressum</span>
              <span>•</span>
              <span className="cursor-pointer hover:underline">Datenschutz</span>
            </div>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-6 border-t border-[#FAF9F6]/10 text-center text-[10px] text-[#E6E2DA]/60 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>&copy; {new Date().getFullYear()} Tina's Getränke. Alle Rechte vorbehalten.</span>
          <span className="flex items-center space-x-1">
            <span>Erstellt mit</span>
            <span className="text-[#8C7B67]">&hearts;</span>
            <span>für exzellente Lieferungen.</span>
          </span>
        </div>
      </footer>

    </div>
  );
}
