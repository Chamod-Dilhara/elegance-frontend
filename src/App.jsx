import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion';
import Lenis from 'lenis';

const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.2 } } };
const cardVariants = { hidden: { opacity: 0, y: 50 }, visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.33, 1, 0.68, 1] } } };

// --- STAGGERED TEXT REVEAL 🔠 (අකුරෙන් අකුර පාවෙලා එන එක) ---
const RevealText = ({ text, className }) => {
  const words = text.split(" ");
  return (
    <span className={`inline-flex flex-wrap ${className}`}>
      {words.map((word, i) => (
        <span key={i} className="overflow-hidden inline-block mr-[0.25em] pb-2">
          <motion.span
            initial={{ y: "120%" }}
            whileInView={{ y: 0 }}
            transition={{ duration: 0.8, delay: i * 0.1, ease: [0.33, 1, 0.68, 1] }}
            viewport={{ once: true }}
            className="inline-block"
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
};

// --- MAGNETIC BUTTON 🧲 ---
const MagneticButton = ({ children, className, onClick, onMouseEnter, onMouseLeave }) => {
  const ref = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleMouse = (e) => {
    const { clientX, clientY } = e;
    const { height, width, left, top } = ref.current.getBoundingClientRect();
    const middleX = clientX - (left + width / 2);
    const middleY = clientY - (top + height / 2);
    setPos({ x: middleX * 0.3, y: middleY * 0.3 }); 
  };
  const reset = () => setPos({ x: 0, y: 0 });

  return (
    <motion.button
      ref={ref} onMouseMove={handleMouse} onMouseLeave={(e) => { reset(); if(onMouseLeave) onMouseLeave(e); }}
      onMouseEnter={onMouseEnter} animate={{ x: pos.x, y: pos.y }}
      transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
      className={className} onClick={onClick}
    >
      {children}
    </motion.button>
  );
};

// --- 3D TILT CARD 🧊 ---
const TiltCard = ({ children }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 30 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 30 });
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["15deg", "-15deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-15deg", "15deg"]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const handleMouseLeave = () => { x.set(0); y.set(0); };

  return (
    <motion.div 
      onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave} 
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }} 
      className="w-full h-full perspective-1000"
    >
      <div style={{ transform: "translateZ(40px)" }} className="w-full h-full">
        {children}
      </div>
    </motion.div>
  );
};

function App() {
  const [products, setProducts] = useState([]); 
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isDark, setIsDark] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [cursorVariant, setCursorVariant] = useState("default");

  const { scrollYProgress } = useScroll();
  const yPos = useTransform(scrollYProgress, [0, 1], [0, 300]);

  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/products')
      .then(response => response.json())
      .then(data => {
        const formattedData = data.map(item => ({ ...item, imageUrl: item.image_url }));
        setProducts(formattedData);
      })
      .catch(error => console.error("Error fetching data:", error));
  }, []);

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smooth: true });
    function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
    return () => lenis.destroy();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const mouseMove = (e) => setMousePosition({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", mouseMove);
    return () => window.removeEventListener("mousemove", mouseMove);
  }, []);

  const variants = {
    default: { x: mousePosition.x - 20, y: mousePosition.y - 20, height: 40, width: 40, backgroundColor: "transparent" },
    hover: { x: mousePosition.x - 40, y: mousePosition.y - 40, height: 80, width: 80, backgroundColor: isDark ? "white" : "black", mixBlendMode: "difference" }
  };

  const cursorEnter = () => setCursorVariant("hover");
  const cursorLeave = () => setCursorVariant("default");

  const addToCart = (product) => {
    setCartItems((prev) => [...prev, product]);
    setQuickViewProduct(null);
    setIsCartOpen(true);
  };
  const removeFromCart = (indexToRemove) => setCartItems((prev) => prev.filter((_, index) => index !== indexToRemove));
  const cartTotal = cartItems.reduce((total, item) => total + parseFloat(item.price.replace('$', '')), 0);

  const themeBg = isDark ? "bg-neutral-950" : "bg-gray-50";
  const themeText = isDark ? "text-white" : "text-black";
  const themeBorder = isDark ? "border-white/10" : "border-black/10";
  const themeCardBg = isDark ? "bg-neutral-900" : "bg-white";
  const themeMutedText = isDark ? "text-gray-400" : "text-gray-500";

  return (
    <div className={`w-full min-h-screen ${themeBg} ${themeText} overflow-x-hidden font-sans transition-colors duration-700 cursor-none relative`}>
      
      {/* --- FILM GRAIN EFFECT 🎞️ (දැන් අනිවාර්යයෙන්ම පෙනෙයි) --- */}
      <div 
        className="fixed inset-0 pointer-events-none z-[9999] opacity-10"
        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E\")" }}
      />

      <motion.div 
        className="fixed top-0 left-0 rounded-full pointer-events-none z-[999] flex items-center justify-center transition-colors"
        variants={variants} animate={cursorVariant} transition={{ type: "spring", stiffness: 500, damping: 28, mass: 0.5 }}
      >
        {cursorVariant === "default" && (
          <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
            <motion.circle cx="50" cy="50" r="48" stroke={isDark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)"} strokeWidth="2" fill="none" />
            <motion.circle cx="50" cy="50" r="48" stroke={isDark ? "white" : "black"} strokeWidth="2" fill="none" style={{ pathLength: scrollYProgress }} />
          </svg>
        )}
        {cursorVariant === "hover" && <span className="text-[10px] font-bold text-black uppercase tracking-widest mix-blend-difference">View</span>}
      </motion.div>

      <AnimatePresence>
        {isLoading && (
          <motion.div initial={{ y: 0 }} exit={{ y: "-100%", transition: { duration: 1, ease: [0.76, 0, 0.24, 1] } }} className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-neutral-950">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, ease: "easeOut" }} className="text-2xl md:text-4xl font-extrabold uppercase tracking-[0.5em] text-white flex flex-col items-center">
              <span>Elegance</span>
              <motion.div initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 2, ease: "easeInOut" }} className="h-[2px] bg-white mt-6" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {quickViewProduct && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setQuickViewProduct(null)} className="fixed inset-0 bg-black/60 backdrop-blur-md z-[80] cursor-pointer" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 50 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 50 }} className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] md:w-[800px] bg-white/10 backdrop-blur-xl border border-white/20 z-[90] flex flex-col md:flex-row shadow-2xl rounded-sm overflow-hidden">
              <div className="w-full md:w-1/2 h-[300px] md:h-[500px]">
                <img src={quickViewProduct.imageUrl} alt={quickViewProduct.name} className="w-full h-full object-cover" />
              </div>
              <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center relative text-white">
                <button onMouseEnter={cursorEnter} onMouseLeave={cursorLeave} onClick={() => setQuickViewProduct(null)} className="absolute top-4 right-6 text-2xl hover:text-gray-300">&times;</button>
                <p className="uppercase tracking-widest text-xs text-gray-400 mb-2">{quickViewProduct.category}</p>
                <h2 className="text-2xl md:text-4xl font-bold uppercase mb-4">{quickViewProduct.name}</h2>
                <p className="text-2xl mb-8">{quickViewProduct.price}</p>
                <MagneticButton onMouseEnter={cursorEnter} onMouseLeave={cursorLeave} onClick={() => addToCart(quickViewProduct)} className="w-full py-4 bg-white text-black uppercase tracking-widest text-sm font-bold mt-auto cursor-none">
                  Add to Cart
                </MagneticButton>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsCartOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] cursor-pointer" />
            <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "tween", duration: 0.4, ease: "easeInOut" }} className={`fixed top-0 right-0 h-full w-full sm:w-[450px] ${themeCardBg} border-l ${themeBorder} z-[70] shadow-2xl flex flex-col`}>
              <div className={`flex justify-between items-center p-6 border-b ${themeBorder}`}>
                <h2 className="text-xl font-bold uppercase tracking-widest">Your Cart ({cartItems.length})</h2>
                <button onMouseEnter={cursorEnter} onMouseLeave={cursorLeave} onClick={() => setIsCartOpen(false)} className="text-2xl cursor-none">&times;</button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {cartItems.length === 0 ? (
                  <div className={`h-full flex flex-col items-center justify-center ${themeMutedText} space-y-4`}>
                    <p className="uppercase tracking-widest text-sm">Your cart is empty</p>
                  </div>
                ) : (
                  cartItems.map((item, index) => (
                    <motion.div key={index} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className={`flex items-center gap-4 ${themeBg} p-3`}>
                      <img src={item.imageUrl} alt={item.name} className="w-20 h-24 object-cover" />
                      <div className="flex-1">
                        <h4 className="text-sm font-semibold truncate w-40">{item.name}</h4>
                        <p className="font-bold mt-2">{item.price}</p>
                      </div>
                      <button onMouseEnter={cursorEnter} onMouseLeave={cursorLeave} onClick={() => removeFromCart(index)} className="text-red-500 uppercase text-xs tracking-wider pr-2 cursor-none">Remove</button>
                    </motion.div>
                  ))
                )}
              </div>
              {cartItems.length > 0 && (
                <div className={`p-6 border-t ${themeBorder} ${themeBg}`}>
                  <div className="flex justify-between items-center mb-6">
                    <span className="uppercase tracking-widest text-sm">Subtotal</span>
                    <span className="text-2xl font-bold">${cartTotal.toFixed(2)}</span>
                  </div>
                  <MagneticButton onMouseEnter={cursorEnter} onMouseLeave={cursorLeave} className={`w-full py-4 ${isDark ? 'bg-white text-black' : 'bg-black text-white'} uppercase tracking-widest text-sm font-bold cursor-none`}>
                    Checkout Now
                  </MagneticButton>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <motion.nav 
        initial={{ y: -50, opacity: 0 }} animate={isLoading ? { y: -50, opacity: 0 } : { y: 0, opacity: 1 }} transition={{ duration: 0.8, delay: 0.5, ease: "easeOut" }} 
        className={`fixed top-0 w-full z-50 flex justify-between items-center px-6 md:px-12 py-6 backdrop-blur-md ${isDark ? 'bg-black/20' : 'bg-white/50'} border-b ${themeBorder}`}
      >
        <div className="text-2xl font-bold tracking-widest uppercase cursor-none">Elegance</div>
        <div className={`hidden md:flex space-x-10 text-xs font-semibold uppercase tracking-[0.2em] ${themeMutedText}`}>
          <a onMouseEnter={cursorEnter} onMouseLeave={cursorLeave} href="#" className="hover:opacity-70 transition-opacity cursor-none">Home</a>
          <a onMouseEnter={cursorEnter} onMouseLeave={cursorLeave} href="#" className="hover:opacity-70 transition-opacity cursor-none">Shop</a>
          <a onMouseEnter={cursorEnter} onMouseLeave={cursorLeave} href="#" className="hover:opacity-70 transition-opacity cursor-none">Collections</a>
        </div>
        <div className="flex items-center space-x-6 text-sm uppercase tracking-widest">
          <button onMouseEnter={cursorEnter} onMouseLeave={cursorLeave} onClick={() => setIsDark(!isDark)} className="text-lg cursor-none z-50 relative">{isDark ? '☀️' : '🌙'}</button>
          <button onMouseEnter={cursorEnter} onMouseLeave={cursorLeave} onClick={() => setIsCartOpen(true)} className="font-bold cursor-none z-50 relative">Cart ({cartItems.length})</button>
        </div>
      </motion.nav>

      {/* --- HERO SECTION --- */}
      <div className="relative w-full h-screen overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat fixed" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1920&auto=format&fit=crop')" }}>
          <div className={`absolute inset-0 ${isDark ? 'bg-black/80' : 'bg-white/60'} backdrop-blur-[2px]`} /> 
        </div>

        {/* GLOWING ORBS 🔮 (දැන් හොඳට පේන විදිහට දීප්තිමත් කරලා තියෙන්නේ) */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 opacity-70">
           <motion.div animate={{ x: [0, 50, -50, 0], y: [0, 30, -30, 0], scale: [1, 1.2, 0.9, 1] }} transition={{ duration: 15, repeat: Infinity, ease: "linear" }} className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-white/20 rounded-full blur-[100px]" />
           <motion.div animate={{ x: [0, -60, 60, 0], y: [0, -40, 40, 0], scale: [1, 1.3, 0.8, 1] }} transition={{ duration: 18, repeat: Infinity, ease: "linear" }} className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-gray-400/20 rounded-full blur-[120px]" />
        </div>

        <div className="relative z-10 flex flex-col items-center justify-center h-full px-4 text-center mt-10">
          <motion.p initial={{ opacity: 0, y: 20 }} animate={isLoading ? { opacity: 0 } : { opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.8 }} className="text-xs md:text-sm uppercase tracking-[0.4em] text-white/70 mb-6">Redefining Modern Fashion</motion.p>
          
          <div className="overflow-hidden leading-tight pb-2">
            <motion.div initial={{ y: "110%" }} animate={isLoading ? { y: "110%" } : { y: 0 }} transition={{ duration: 1, delay: 1, ease: [0.33, 1, 0.68, 1] }} className={`text-5xl md:text-8xl font-extrabold tracking-tighter ${isDark ? 'text-white' : 'text-black'}`}>
              WEAR YOUR
            </motion.div>
          </div>
          <div className="overflow-hidden leading-tight mb-12 pb-2">
             <motion.div initial={{ y: "110%" }} animate={isLoading ? { y: "110%" } : { y: 0 }} transition={{ duration: 1, delay: 1.2, ease: [0.33, 1, 0.68, 1] }} className="text-5xl md:text-8xl font-extrabold tracking-tighter">
               <span className="text-transparent bg-clip-text bg-gradient-to-r from-gray-300 to-gray-600">ATTITUDE</span>
             </motion.div>
          </div>
          
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={isLoading ? { opacity: 0 } : { opacity: 1, scale: 1 }} transition={{ duration: 0.5, delay: 1.8 }}>
             <MagneticButton 
                onMouseEnter={cursorEnter} onMouseLeave={cursorLeave} 
                className={`px-10 py-4 border ${isDark ? 'border-white text-white hover:bg-white hover:text-black' : 'border-black text-black hover:bg-black hover:text-white'} uppercase tracking-widest text-xs font-bold transition-all duration-500 cursor-none relative z-50`}
             >
                Explore Collection
             </MagneticButton>
          </motion.div>
        </div>
      </div>

      <div className={`relative z-20 w-full ${themeBg} px-6 md:px-12 py-32 border-b ${themeBorder}`}>
        <div className="mb-16 md:mb-24 flex flex-col md:flex-row justify-between items-end">
          <div>
            <p className={`uppercase tracking-[0.3em] text-xs mb-4 ${themeMutedText}`}>Curated For You</p>
            <h2 className="text-4xl md:text-5xl font-bold uppercase tracking-wider">
              {/* STAGGERED TEXT USE 🔠 */}
              <RevealText text="Our Collections" />
            </h2>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-4 h-[1000px] md:h-[700px]">
          <motion.div onMouseEnter={cursorEnter} onMouseLeave={cursorLeave} initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.1 }} viewport={{ once: true }} className={`relative group overflow-hidden md:col-span-2 md:row-span-2 cursor-none ${themeCardBg}`}>
            <img src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?q=80&w=1200&auto=format&fit=crop" alt="Summer Collection" className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-110" />
            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-700" />
            <div className="absolute bottom-10 left-10 right-10 text-white"><h3 className="text-3xl md:text-5xl font-bold uppercase tracking-widest mb-2">Summer<br/>Collection</h3></div>
          </motion.div>
          <motion.div onMouseEnter={cursorEnter} onMouseLeave={cursorLeave} initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.3 }} viewport={{ once: true }} className={`relative group overflow-hidden md:col-span-1 md:row-span-1 cursor-none ${themeCardBg}`}>
            <img src="https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=800&auto=format&fit=crop" alt="Formal Elegance" className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-110" />
            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-700" />
            <div className="absolute bottom-8 left-8 text-white"><h3 className="text-2xl font-bold uppercase tracking-widest mb-2">Formal</h3></div>
          </motion.div>
          <motion.div onMouseEnter={cursorEnter} onMouseLeave={cursorLeave} initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.5 }} viewport={{ once: true }} className={`relative group overflow-hidden md:col-span-1 md:row-span-1 cursor-none ${themeCardBg}`}>
            <img src="https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=800&auto=format&fit=crop" alt="Accessories" className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-110" />
            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-700" />
            <div className="absolute bottom-8 left-8 text-white"><h3 className="text-2xl font-bold uppercase tracking-widest mb-2">Accessories</h3></div>
          </motion.div>
        </div>
      </div>

      <div className="relative z-20 w-full h-[60vh] md:h-[80vh] overflow-hidden bg-black flex items-center justify-center cursor-none">
        <motion.div style={{ y: yPos }} className="absolute inset-0 w-full h-[120%] -top-[10%]">
          <video autoPlay loop muted playsInline className="w-full h-full object-cover opacity-60">
            <source src="https://videos.pexels.com/video-files/5310858/5310858-uhd_2560_1440_25fps.mp4" type="video/mp4" />
          </video>
        </motion.div>
        <div className="relative z-10 text-center text-white px-4">
          <p className="text-xs md:text-sm uppercase tracking-[0.5em] mb-4 text-gray-300">The Art of Dressing</p>
          <h2 className="text-4xl md:text-7xl font-extrabold uppercase tracking-widest mix-blend-overlay">
            {/* STAGGERED TEXT USE 🔠 */}
            <RevealText text="Crafted For" /> <br/> <RevealText text="Perfection" />
          </h2>
        </div>
      </div>

      <div className={`relative z-20 w-full ${themeBg} px-6 md:px-12 py-32 border-b ${themeBorder}`}>
        <div className="mb-16 md:mb-24 text-center">
          <p className={`uppercase tracking-[0.3em] text-xs mb-4 ${themeMutedText}`}>Hot Right Now</p>
          <h2 className="text-4xl md:text-5xl font-bold uppercase tracking-tighter">
            {/* STAGGERED TEXT USE 🔠 */}
            <RevealText text="Trending Now" />
          </h2>
        </div>

        {products.length === 0 ? (
          <div className={`text-center py-20 ${themeMutedText} uppercase tracking-widest`}>Loading products from Database...</div>
        ) : (
          <motion.div variants={containerVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
            {products.map((product) => (
              <motion.div key={product.id} variants={cardVariants} className="group cursor-none h-full">
                <TiltCard>
                  <div className={`relative overflow-hidden ${themeCardBg} mb-6 aspect-[3/4] shadow-2xl`}>
                    <img onMouseEnter={cursorEnter} onMouseLeave={cursorLeave} src={product.imageUrl} alt={product.name} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
                    <button 
                      onMouseEnter={cursorEnter} onMouseLeave={cursorLeave} onClick={() => setQuickViewProduct(product)}
                      className="absolute top-4 right-4 w-10 h-10 bg-white/20 backdrop-blur-md text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white hover:text-black z-10 cursor-none"
                    >
                      +
                    </button>
                    <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out">
                      <MagneticButton onMouseEnter={cursorEnter} onMouseLeave={cursorLeave} onClick={() => addToCart(product)} className="w-full bg-white text-black text-xs font-bold uppercase tracking-widest py-3 hover:bg-gray-200 transition-colors shadow-xl cursor-none">
                        Add to Cart
                      </MagneticButton>
                    </div>
                  </div>
                </TiltCard>
                <div className="space-y-1 px-1 mt-4">
                  <p className={`text-xs uppercase tracking-widest ${themeMutedText}`}>{product.category}</p>
                  <h3 className="text-sm font-semibold truncate">{product.name}</h3>
                  <p className="text-lg font-bold pt-1">{product.price}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      <div className={`relative z-20 w-full ${isDark ? 'bg-white text-black' : 'bg-black text-white'} py-4 overflow-hidden flex whitespace-nowrap`}>
        <motion.div animate={{ x: ["0%", "-50%"] }} transition={{ repeat: Infinity, duration: 15, ease: "linear" }} className="flex gap-16 text-xs font-extrabold uppercase tracking-[0.2em] cursor-none" onMouseEnter={cursorEnter} onMouseLeave={cursorLeave}>
          <div className="flex gap-16">
            <span>✦ Free Worldwide Shipping</span><span>✦ 30-Day Returns</span><span>✦ Premium Quality</span><span>✦ Secure Checkout</span>
          </div>
          <div className="flex gap-16 pr-16">
            <span>✦ Free Worldwide Shipping</span><span>✦ 30-Day Returns</span><span>✦ Premium Quality</span><span>✦ Secure Checkout</span>
          </div>
        </motion.div>
      </div>

      <footer className={`relative z-20 ${themeBg} pt-24 pb-10 px-6 md:px-12`}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8 mb-16">
          <div className="md:col-span-1">
            <h2 className="text-2xl font-bold tracking-widest uppercase mb-6 cursor-none" onMouseEnter={cursorEnter} onMouseLeave={cursorLeave}>Elegance</h2>
            <p className={`${themeMutedText} text-sm leading-relaxed mb-6`}>Redefining modern fashion with premium, sustainable clothing designed for the contemporary individual.</p>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest mb-6">Shop</h4>
            <ul className={`space-y-4 text-sm ${themeMutedText}`}>
              <li><a href="#" className="hover:opacity-70 transition-opacity cursor-none" onMouseEnter={cursorEnter} onMouseLeave={cursorLeave}>New Arrivals</a></li>
              <li><a href="#" className="hover:opacity-70 transition-opacity cursor-none" onMouseEnter={cursorEnter} onMouseLeave={cursorLeave}>Best Sellers</a></li>
              <li><a href="#" className="hover:opacity-70 transition-opacity cursor-none" onMouseEnter={cursorEnter} onMouseLeave={cursorLeave}>Summer Collection</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest mb-6">Support</h4>
            <ul className={`space-y-4 text-sm ${themeMutedText}`}>
              <li><a href="#" className="hover:opacity-70 transition-opacity cursor-none" onMouseEnter={cursorEnter} onMouseLeave={cursorLeave}>FAQ</a></li>
              <li><a href="#" className="hover:opacity-70 transition-opacity cursor-none" onMouseEnter={cursorEnter} onMouseLeave={cursorLeave}>Shipping & Returns</a></li>
              <li><a href="#" className="hover:opacity-70 transition-opacity cursor-none" onMouseEnter={cursorEnter} onMouseLeave={cursorLeave}>Contact Us</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest mb-6">Newsletter</h4>
            <p className={`${themeMutedText} text-sm mb-4`}>Subscribe to receive updates, access to exclusive deals, and more.</p>
            <div className="flex z-50 relative">
              <input type="email" placeholder="Enter your email" className={`bg-transparent border ${themeBorder} px-4 py-3 text-sm focus:outline-none focus:border-current w-full transition-colors cursor-none`} onMouseEnter={cursorEnter} onMouseLeave={cursorLeave} />
              <button className={`${isDark ? 'bg-white text-black' : 'bg-black text-white'} px-6 py-3 text-xs font-bold uppercase tracking-widest cursor-none`} onMouseEnter={cursorEnter} onMouseLeave={cursorLeave}>Subscribe</button>
            </div>
          </div>
        </div>
        <div className={`flex flex-col md:flex-row justify-between items-center pt-8 border-t ${themeBorder} text-xs ${themeMutedText} uppercase tracking-widest`}>
          <p>&copy; 2026 Elegance. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0 relative z-50">
            <a href="#" className="hover:opacity-70 transition-opacity cursor-none" onMouseEnter={cursorEnter} onMouseLeave={cursorLeave}>Instagram</a>
            <a href="#" className="hover:opacity-70 transition-opacity cursor-none" onMouseEnter={cursorEnter} onMouseLeave={cursorLeave}>Twitter</a>
            <a href="#" className="hover:opacity-70 transition-opacity cursor-none" onMouseEnter={cursorEnter} onMouseLeave={cursorLeave}>TikTok</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;