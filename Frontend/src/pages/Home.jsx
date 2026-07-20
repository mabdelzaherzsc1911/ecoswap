import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { fetchCategories, resolveCategoryImageUrl } from "../services/ecoswapCategoriesApi";
import { fetchLatestSwaps } from "../services/ecoswapSwapApi";
import { getStoredAuthToken } from "../services/ecoswapAuthApi";
import hero from "../assets/images/heroimg.png";
import aboutImage from "../assets/images/aboutimg.jpg";
import CommunityPlatform from "../assets/images/Community Platform.png";
import ChatbotAssistance from "../assets/images/Chatbot Assistance.png";
import ProductSwapping from "../assets/images/Product Swapping.png";
import search from "../assets/images/search.png";
import choose from "../assets/images/choose.png";
import swap from "../assets/images/swap.png";
import electronicsFallback from "../assets/images/electronics-fallback.jpg";
// Animation Variants
const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.2 }
  }
};

export default function Home() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");
  const [latestSwaps, setLatestSwaps] = useState([]);

  // لو اليوزر عامل login يروح يضيف منتج، ولو لأ يروح يعمل login الأول
  const handleStartSwap = () => {
    if (getStoredAuthToken()) {
      navigate("/add-item");
    } else {
      navigate("/login");
    }
  };

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const rows = await fetchCategories();
        if (!cancelled) {
          setCategories(
            rows
              .filter((c) => c.name)
              .map((c) => ({
                id: c.id,
                name: c.name,
                image: c.image ?? resolveCategoryImageUrl(c.imageUrl),
              }))
          );
          setCategoriesError("");
        }
      } catch (e) {
        if (!cancelled) {
          setCategories([]);
          setCategoriesError(e?.message || "Could not load categories from the server.");
        }
      } finally {
        if (!cancelled) setCategoriesLoading(false);
      }
    }

    async function loadSwaps() {
      const swaps = await fetchLatestSwaps();
      if (!cancelled) {
        setLatestSwaps(swaps);
      }
    }

    loadCategories();
    loadSwaps();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="font-sans bg-[#f9faf7] text-[#2f4f4f] scroll-smooth">

      {/* Hero Section */}
      <section className="relative w-full min-h-screen flex items-center overflow-hidden bg-white">
        <div className="absolute right-0 top-0 bottom-0 w-[30%] md:w-[35%] lg:w-[40%] bg-[#467c6d] z-0" />
        <div className="relative w-full max-w-7xl mx-auto px-6 sm:px-12 lg:px-16 grid grid-cols-1 md:grid-cols-2 gap-8 items-center z-10">

          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            className="flex flex-col justify-center py-12">
            <h2 className="text-[56px] font-bold text-[#467c6d] tracking-tight mb-2 leading-none">
              EcoSwap
            </h2>
            <p className="text-[22px] font-bold text-black mb-3">
              Give your things a second life.
            </p>
            <p className="text-gray-500 text-[18px] mb-8 max-w-md leading-relaxed font-normal">
              Things that you no longer use can be useful
              <br />
              Share your items for swap or for free
            </p>
            <div className="flex gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleStartSwap}
                className="bg-[#467c6d] text-white px-8 py-3 rounded-full text-base font-medium hover:bg-[#39665a] transition duration-200 shadow-md"
              >
                Start Swap
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05, backgroundColor: "#f3f4f6" }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate("/products")}
                className="border border-black text-black px-8 py-3 rounded-full transition duration-200"
              >
                Explore Products
              </motion.button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative flex items-center justify-start h-full">
            <motion.div
              whileHover={{ scale: 1.06, y: -10, rotate: 1.5,}}
              animate={{ y: [0, -10, 0]}}
              transition={{ y: { duration: 3, repeat: Infinity, ease: "easeInOut",}, scale: {duration: 0.3,}, rotate: {duration: 0.3,}, }}
              className="relative -ml-11 sm:-ml-20 md:-ml-24 lg:-ml-32 xl:-ml-40 cursor-pointer">
              <img
                src={hero}
                alt="Recycle"
                className="w-[420px] h-[420px] sm:w-[500px] sm:h-[500px] lg:w-[700px] lg:h-[600px] object-contain max-w-none select-none" draggable="false"/>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Categories Section */}
      <section id="categories-section" className="max-w-7xl mx-auto px-6 py-20 scroll-mt-20">
        <motion.h3
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-3xl font-semibold mb-10"
        >
          Our Categories
        </motion.h3>

        {categoriesLoading && (
          <p className="mb-6 text-center text-sm text-gray-500">Loading categories…</p>
        )}

        {categoriesError && !categoriesLoading && (
          <p className="mb-6 text-center text-sm text-red-600" role="alert">
            {categoriesError}
          </p>
        )}

        {!categoriesLoading && !categoriesError && categories.length === 0 && (
          <p className="mb-6 text-center text-sm text-gray-500">No categories available on the server yet.</p>
        )}

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid md:grid-cols-3 gap-8"
        >
          {categories.map((c) => (
            <motion.div
              key={c.id ?? c.name}
              variants={fadeInUp}
              whileHover={{ y: -10, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}
              className="border rounded-xl p-6 text-center bg-white transition-all duration-300"
            >
              <img
                src={c.image}
                alt={c.name}
 onError={(e) => {
  e.currentTarget.onerror = null;
  e.currentTarget.src = electronicsFallback;
}}
                className="mx-auto mb-4 h-40 w-full max-w-xs rounded object-contain"
              />
              <h4 className="font-semibold mb-2">{c.name}</h4>
              <button
                type="button"
                onClick={() => navigate(`/products/${encodeURIComponent(c.name)}`)}
                className="bg-[#467c6d] text-white px-4 py-2 rounded hover:bg-[#39665a] transition-colors"
              >
                View More
              </button>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Latest Swaps */}
      <section className="max-w-7xl mx-auto px-6 pb-20">
        <h3 className="text-3xl font-semibold mb-6">Latest Swaps</h3>

        {latestSwaps.length === 0 && (
          <p className="mb-6 text-center text-sm text-gray-500">No swaps are available right now.</p>
        )}

        <div className="space-y-4">
          {latestSwaps.map((s, i) => (
            <motion.div
              key={s.id ?? i}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ x: 10 }}
              className="bg-gray-100 p-4 rounded-lg cursor-default border-l-4 border-transparent hover:border-[#467c6d] transition-all"
            >
              <div className="flex items-center gap-4">
            <img
  src={s.image}
  alt={s.title}
  className="w-20 h-20 rounded-lg object-cover"
/>
                <div>
                  <p className="font-medium">{s.title}</p>
                  <span className="text-sm text-gray-500">{s.time}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

     {/* About Section */}
<section id="about-section" className="max-w-7xl mx-auto px-6 py-20 scroll-mt-20">
  <h2 className="text-4xl font-bold text-black mb-10">About Us</h2>
  
  <div className="relative grid md:grid-cols-2 gap-12 items-start">
    
    {/* Left Side: Image */}
    <div className="relative">
      <img 
        src={aboutImage} 
        alt="About EcoSwap" 
        className="w-full h-auto rounded-3xl object-cover shadow-sm" 
      />
    </div>

    {/* Right Side: Text Content */}
    <div className="pt-4">
      <p className="text-[#4a4a4a] text-[18px] md:text-[20px] leading-[1.7] mb-10 md:top-10">
        <span className="text-[#467c6d] font-bold">EcoSwap</span> is a community-driven marketplace
        designed to give your unused items a second life. We make it simple and safe for you
        to trade goods with others, turning clutter into new treasures.
        <br /><br />
        By choosing to swap instead of buy, you are actively reducing landfill waste and
        preserving natural resources. It's a smarter way to shop that saves your money
        and protects our planet at the same time.
      </p>

      {/* Stats Overlay Box */}
      <div className="md:absolute md:bottom-10 md:left-1 lg:left-1/4 right-0 bg-[#548477] text-white rounded-[32px] p-8 md:p-12 shadow-xl z-10 flex flex-wrap justify-around items-center gap-8">
        <div className="text-center">
          <p className="text-2xl md:text-3xl font-bold mb-1">+10,000</p>
          <p className="text-sm md:text-base opacity-90 font-medium leading-tight">Customers Served</p>
        </div>
        
        <div className="text-center border-white/20">
          <p className="text-2xl md:text-3xl font-bold mb-1">85%</p>
          <p className="text-sm md:text-base opacity-90 font-medium leading-tight">Save Money</p>
        </div>
        
        <div className="text-center">
          <p className="text-2xl md:text-3xl font-bold mb-1">50%</p>
          <p className="text-sm md:text-base opacity-90 font-medium leading-tight">Reduce Waste</p>
        </div>
      </div>
    </div>

  </div>
</section>
      {/* Our Service */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <h3 className="text-4xl font-bold mb-12 text-[#000000]">Our Service</h3>
        <div className="grid md:grid-cols-3 gap-10">
          <Service
            icon={<img src={ProductSwapping} alt="Community" className="w-15 h-12 object-contain" />}
            title="Product Swapping"
            desc="Exchange unused or pre-loved eco-friendly items with others easily no money needed, sustainable sharing."
          />
          <Service
            icon={<img src={CommunityPlatform} alt="Community" className="w-15 h-12 object-contain" />}
            title="Community Platform"
            desc="Join our community to share green tips, learn DIY upcycling, and support others on their eco journey."
          />
          <Service
            icon={<img src={ChatbotAssistance} alt="Community" className="w-15 h-12 object-contain" />}
            title="Chatbot Assistance"
            desc="An AI chatbot guides users, answers sustainability questions, and helps them navigate the platform."
          />
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-[#467c6d] text-white py-20 overflow-hidden">
          <motion.h3
            initial={{ y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            className="text-center text-5xl font-bold mb-16 -mt-10">
            How It Work
          </motion.h3>
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-12 text-center px-6">
          <HowCard
            delay={0}
            icon={<img src={search} alt="Community" className="w-15 h-12 object-contain" />}
            title="Search"
            desc="Search the product you want to swap with an eco-friendly alternative"
          />
          <HowCard
            delay={0.2}
            icon={<img src={choose} alt="Community" className="w-16 h-13 object-contain" />}
            title="Choose"
            desc="Discover all the eco-friendly alternatives available online to choose the best alternative for you"
          />
          <HowCard
            delay={0.4}
            icon={<img src={swap} alt="Community" className="w-16 h-13 object-contain" />}
            title="Swap"
            desc="Swap your everyday item with an eco-friendly alternative, at the best possible price, and the right design"
          />
        </div>
      </section>

      {/* Footer Block */}
      <footer className="bg-[#e8f0e4] px-6 py-14">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-10 text-sm">
          <div>
            <h4 className="font-bold text-lg text-[#467c6d] mb-4">EcoSwap</h4>
            <p className="max-w-xs text-gray-600">
              Give your things a second life by swapping unused items sustainably.
            </p>
          </div>

          <FooterCol
            title="Quick Links"
            items={["Home", "Category", "Products", "About", "Contact"]}
            customPaths={{
              "Home": "/",
              "Category": "/#categories-section",
              "About": "/#about-section",
              "Contact": "/contact-us"
            }}
          />

          <FooterCol
            title="User"
            items={["My Profile", "Saved Item", "Login", "Sign Up"]}
            customPaths={{ "My Profile": "/my-profile", "Saved Item": "/wishlist", "Sign Up": "/register" }}/>

          <div>
            <h4 className="font-semibold mb-3 text-black">Contact</h4>
            <div className="space-y-1 text-gray-600">

              <motion.div
                whileHover={{ x: 3 }}
                transition={{ duration: 0.2 }}
                className="w-fit text-sm text-gray-600 hover:text-[#467c6d] cursor-pointer">
                Email: user@gmail.com
              </motion.div>

              <motion.div
                whileHover={{ x: 3 }}
                transition={{ duration: 0.2 }}
                className="w-fit text-sm text-gray-600 hover:text-[#467c6d] cursor-pointer">
                Phone: +20 3444164
              </motion.div>

              <motion.div
                whileHover={{ x: 3 }}
                transition={{ duration: 0.2 }}
                className="w-fit text-sm text-gray-600 hover:text-[#467c6d] cursor-pointer">
                Location: Egypt
              </motion.div>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}

/* ---------- Sub-Components with Enhanced Animations ---------- */

function HowCard({ icon, title, desc, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ delay: delay, duration: 0.5 }}
      viewport={{ once: true }}
    >
      <motion.div
        whileHover={{ rotate: 10, scale: 1.1 }}
        className="bg-[#97CB9C] w-32 h-32 flex items-center justify-center rounded-full mx-auto mb-4 -mt-7 text-[#467c6d] shadow-lg"
      >
        {icon}
      </motion.div>
      <h4 className="font-black text-3xl mb-4">{title}</h4>
      <p className="text-sm max-w-[220px] mx-auto">{desc}</p>
    </motion.div>
  );
}

function Service({ title, desc, icon }) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-[#f9faf9] p-8 rounded-2xl border border-gray-300 flex flex-col items-center text-center h-full transition-all hover:shadow-md hover:border-[#467c6d]/30"
    >
      <div className="mb-8 flex items-center justify-center">{icon}</div>
      <h4 className="text-[24px] font-bold text-[#000000] mb-4">{title}</h4>
      <p className="text-gray-500 text-[16px] leading-relaxed px-2">{desc}</p>
    </motion.div>
  );
}

function FooterCol({ title, items, customPaths = {} }) {
  return (
    <div>
      <h4 className="font-semibold mb-3 text-black">{title}</h4>

      <ul className="space-y-2">
        {items.map((item, idx) => {
          const targetUrl =
            customPaths[item] ||
            `/${item.toLowerCase().replace(/\s+/g, "-")}`;

          const linkClass =
            "text-gray-600 inline-block py-1 transition-all duration-300 hover:text-[#467c6d] hover:opacity-100 opacity-80";

          if (targetUrl.includes("#")) {
            return (
              <li key={idx}>
                <motion.div
                  whileHover={{ x: 3 }}
                  transition={{ duration: 0.2 }}
                  className="w-fit"
                >
                  <a href={targetUrl} className={linkClass}>
                    {item}
                  </a>
                </motion.div>
              </li>
            );
          }

          return (
            <li key={idx}>
              <motion.div
                whileHover={{ x: 3 }}
                transition={{ duration: 0.2 }}
                className="w-fit">
                <Link to={targetUrl} className={linkClass}>
                  {item}
                </Link>
              </motion.div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
