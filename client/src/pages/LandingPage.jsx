import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import bgImage from '../images/IN-en-20260420-TRIFECTA-perspective_52edec47-1b88-414a-bbbe-670f7229d886_large.jpg';

// Import local images for Trending (using the provided webp hashes as examples, but in a real app these come from API)
import t1 from '../images/AAAABQgWmv4MU2g7Oub5Ex-56FBnUxcIQ87cIdsihly0wg4S3VIoBicMNlp6ntHHoMIx1RHagYcMwAGZ14ewFBH1MrEH9E8J50Zy2_jC4kiq.webp';
import t2 from '../images/AAAABUIM3xKAbX2Qn6U3dyFkajKcjpvyFHAc39G0FIgtZ5IIPLMLaskUkSn3lVMlLPiMxxf4kZuEMOQGglZ8AFr0-pZPcNprrEKYhGKJFen5.webp';
import t3 from '../images/AAAABUcQs_WZr9J-df5c-sTvcbloKKiKq1Eg7fi1uqvBbKOTn2uXrVs7fVC2YeGyk-5MmGRcIykGb24f_M0z-ylS55rbz0fr31LnQoLnfTCt.webp';
import t4 from '../images/AAAABXIpU6Lz9l0tvx3mTTW9sCAXNOOXjsxa8wjUw4_MYBkGihaBn3MPrw0JFMgJQxbIAQkoJWNszVs4bplO-V4nPKzunpoGtgWqulc-d0Ax37a46qv2bLPZrFo7ZmivdaWt5yd3h2nEdQ.webp';
import t5 from '../images/AAAABXQFv50zSjOVXZPCsDJ7nzrq54UudMMfo1O_bNzAxF_-0eorwvgJCwiEs4_wV91AhJfLfwbewgA1-8svt3ebQJkn8WyXIVGYdUAxA9vnnC354LKwFqTkCn0zR7cXM0yrQ4Ua18nljQ.webp';
import t6 from '../images/AAAABYEpB1yOguPpivhuxzxnMAKlf-veaR79eQd7x_3HoiHPpF8drzQNtn2YoNzOuCtwsWeuUMk6AVsfCMRRl-tSrEPUeHMn_8uCrph5CcPmVbc5McXsxq7cZQHNPEC4XJF1QsFrf1alTA.webp';
import t7 from '../images/AAAABZBz0clOwylytxr_IGH7ahR6Z4njfU3qU5F2p1M2NoeJss21QGAepbRQZb0IPzmj54m9Z8DRXunTBl9gVu8gY-vpZJTkdJySJGApQknK.webp';
import t8 from '../images/AAAABbQ61AI1CopxM7ZqNgsazpWpDyG31F95dBlda1ZvKECjX2KMbosaVemDB7W9oq26WOg8lghsoKrNchXDTTgJjHqO8VF3aGoX7PjfyPP-.webp';
import t9 from '../images/AAAABe3NxIeT-EiMKJriLsq8x8p__gp0aw4_RllFLL-j1x3SJ12_XCDqpO5f1lI-f9T2KvZ67PmXoLhrx691oMEpwq5_hu6u5Xu44P17UMZa.webp';
import t10 from '../images/AAAABeE0CbYnbZZwNsyWlKuFaOcxlaAmIloQmR9E6ei6sjJRSJtQItgz3bGbEm6LW24qKgk65ZHygVlDn1xxddW6NrhEoGnUYv7G84B6E029Y6lyU7IhCvf_lbaM156Ad1FOMx6JW2ti7g.webp';

const faqs = [
  { question: "What is Netflix?", answer: "Netflix is a streaming service that offers a wide variety of award-winning TV shows, movies, anime, documentaries and more – on thousands of internet-connected devices.\n\nYou can watch as much as you want, whenever you want, without a single ad – all for one low monthly price. There's always something new to discover, and new TV shows and movies are added every week!" },
  { question: "How much does Netflix cost?", answer: "Watch Netflix on your smartphone, tablet, Smart TV, laptop, or streaming device, all for one fixed monthly fee. Plans range from ₹149 to ₹649 a month. No extra costs, no contracts." },
  { question: "Where can I watch?", answer: "Watch anywhere, anytime. Sign in with your Netflix account to watch instantly on the web at netflix.com from your personal computer or on any internet-connected device that offers the Netflix app, including smart TVs, smartphones, tablets, streaming media players and game consoles.\n\nYou can also download your favourite shows with the iOS or Android app. Use downloads to watch while you're on the go and without an internet connection. Take Netflix with you anywhere." },
  { question: "How do I cancel?", answer: "Netflix is flexible. There are no annoying contracts and no commitments. You can easily cancel your account online in two clicks. There are no cancellation fees – start or stop your account anytime." },
  { question: "What can I watch on Netflix?", answer: "Netflix has an extensive library of feature films, documentaries, TV shows, anime, award-winning Netflix originals, and more. Watch as much as you want, anytime you want." },
  { question: "Is Netflix good for kids?", answer: "The Netflix Kids experience is included in your membership to give parents control while kids enjoy family-friendly TV shows and films in their own space.\n\nKids profiles come with PIN-protected parental controls that let you restrict the maturity rating of content kids can watch and block specific titles you don’t want kids to see." }
];

const reasons = [
  { title: "Enjoy on your TV", desc: "Watch on smart TVs, PlayStation, Xbox, Chromecast, Apple TV, Blu-ray players and more.", icon: "📺" },
  { title: "Download your shows to watch offline", desc: "Save your favourites easily and always have something to watch.", icon: "📥" },
  { title: "Watch everywhere", desc: "Stream unlimited movies and TV shows on your phone, tablet, laptop, and TV.", icon: "🔭" },
  { title: "Create profiles for kids", desc: "Send kids on adventures with their favourite characters in a space made just for them — free with your membership.", icon: "🎭" }
];

const LandingPage = () => {
  const [email, setEmail] = useState('');
  const [openFaq, setOpenFaq] = useState(null);
  const navigate = useNavigate();

  const handleGetStarted = async (e) => {
    e.preventDefault();
    if (!email) return;

    try {
      // In a real app we would import axios, but we can use fetch here or import axios
      // I'll assume axios is available or use fetch for simplicity. Let's use fetch.
      const res = await fetch('http://localhost:5000/api/auth/check-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      
      if (data.exists) {
        navigate('/login', { state: { email } });
      } else {
        navigate('/plan-selection', { state: { email } });
      }
    } catch (err) {
      console.error('Error checking user', err);
      // Fallback
      navigate('/plan-selection', { state: { email } });
    }
  };

  return (
    <div className="bg-black min-h-screen text-white font-sans overflow-x-hidden">
      {/* Hero Section */}
      <div className="relative min-h-[600px] md:min-h-[700px] flex flex-col items-center justify-center border-b-[8px] border-[#232323]">
        {/* Background Image */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img 
            src={bgImage} 
            alt="Netflix Background" 
            className="w-full h-full object-cover opacity-80 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/60" />
          <div className="absolute inset-0 bg-black/20" />
        </div>

        {/* Content */}
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto mt-16">
          <h1 className="text-3xl md:text-5xl lg:text-[3.5rem] font-extrabold mb-4 tracking-tight leading-tight">
            Unlimited movies, <br className="hidden md:block" />shows, and more
          </h1>
          <p className="text-lg md:text-xl font-medium mb-6">Starts at ₹149. Cancel at any time.</p>
          
          <form onSubmit={handleGetStarted} className="mt-4 flex flex-col items-center w-full max-w-3xl mx-auto">
            <h3 className="text-base md:text-lg mb-4">Ready to watch? Enter your email to create or restart your membership.</h3>
            <div className="flex flex-col sm:flex-row w-full gap-2 px-2">
              <input
                type="email"
                placeholder="Email address"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 bg-black/60 border border-gray-500 rounded px-4 py-3.5 text-white placeholder-gray-400 focus:outline-none focus:border-white focus:ring-2 focus:ring-white/20 transition backdrop-blur-sm"
              />
              <button 
                type="submit"
                className="bg-netflix-red hover:bg-red-700 text-white font-bold text-xl md:text-2xl px-6 py-3.5 rounded flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                Get Started <span className="text-2xl">›</span>
              </button>
            </div>
          </form>
        </div>

        {/* Curved separator */}
        <div className="absolute bottom-0 w-full h-16 overflow-hidden">
          <div className="absolute bottom-0 w-[150%] left-[-25%] h-[200%] bg-transparent border-b-[4px] border-b-pink-600 rounded-[50%] blur-[2px] opacity-30"></div>
          <div className="absolute bottom-[-1px] w-[150%] left-[-25%] h-[200%] bg-black rounded-[50%]"></div>
        </div>
      </div>

      {/* Trending Now Section */}
      <div className="py-16 px-4 md:px-12 md:py-20 border-b-[8px] border-[#232323] max-w-[1400px] mx-auto w-full">
        <h2 className="text-2xl md:text-xl font-bold mb-6">Trending Now</h2>
        <div className="relative w-full overflow-x-auto pb-8 no-scrollbar">
          <div className="flex gap-12 md:gap-16 pl-6 md:pl-10">
            {[t1, t2, t3, t4, t5, t6, t7, t8, t9, t10].map((img, idx) => (
              <div key={idx} className="relative flex-none w-[120px] md:w-[160px] lg:w-[180px] hover:scale-105 transition-transform cursor-pointer group">
                <span 
                  className="absolute -left-6 md:-left-10 bottom-[-10px] md:bottom-[-20px] text-[100px] md:text-[140px] font-black leading-none tracking-tighter text-black z-20 transition-colors group-hover:text-gray-900"
                  style={{
                    WebkitTextStroke: '3px #555',
                    textShadow: '0 0 15px rgba(0,0,0,0.8)'
                  }}
                >
                  {idx + 1}
                </span>
                <img 
                  src={img} 
                  alt={`Trending ${idx + 1}`} 
                  className="w-full h-auto rounded-md shadow-xl relative z-10"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* More reasons to join */}
      <div className="py-16 px-4 md:px-12 md:py-20 border-b-[8px] border-[#232323] max-w-[1400px] mx-auto w-full">
        <h2 className="text-2xl md:text-xl font-bold mb-6">More reasons to join</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {reasons.map((reason, idx) => (
            <div key={idx} className="bg-gradient-to-br from-[#192247] to-[#210e17] rounded-2xl p-6 relative min-h-[260px] shadow-lg border border-white/5">
              <h3 className="text-xl md:text-2xl font-bold mb-3">{reason.title}</h3>
              <p className="text-gray-400 text-sm md:text-base pr-4">{reason.desc}</p>
              <div className="absolute bottom-6 right-6 text-4xl opacity-80 drop-shadow-[0_0_15px_rgba(255,0,128,0.5)]">
                {reason.icon}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ Section */}
      <div className="py-16 px-4 md:px-12 md:py-20 border-b-[8px] border-[#232323] max-w-[1400px] mx-auto w-full">
        <h2 className="text-2xl md:text-xl font-bold mb-6">Frequently Asked Questions</h2>
        <div className="flex flex-col gap-2 w-full max-w-4xl mx-auto">
          {faqs.map((faq, idx) => (
            <div key={idx} className="bg-[#2d2d2d] hover:bg-[#414141] transition duration-200">
              <button 
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full text-left px-6 py-6 text-xl md:text-2xl flex justify-between items-center outline-none"
              >
                {faq.question}
                <span className={`text-4xl font-light transition-transform duration-300 ${openFaq === idx ? 'rotate-45' : ''}`}>+</span>
              </button>
              {openFaq === idx && (
                <div className="px-6 py-6 text-lg md:text-xl border-t border-black bg-[#2d2d2d] whitespace-pre-wrap">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Bottom Email Input */}
        <form onSubmit={handleGetStarted} className="mt-12 flex flex-col items-center w-full max-w-3xl mx-auto">
          <h3 className="text-base md:text-lg mb-4">Ready to watch? Enter your email to create or restart your membership.</h3>
          <div className="flex flex-col sm:flex-row w-full gap-2 px-2">
            <input
              type="email"
              placeholder="Email address"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 bg-black/60 border border-gray-500 rounded px-4 py-3.5 text-white placeholder-gray-400 focus:outline-none focus:border-white focus:ring-2 focus:ring-white/20 transition"
            />
            <button 
              type="submit"
              className="bg-netflix-red hover:bg-red-700 text-white font-bold text-xl md:text-2xl px-6 py-3.5 rounded flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              Get Started <span className="text-2xl">›</span>
            </button>
          </div>
        </form>
      </div>

      {/* Footer */}
      <footer className="py-16 px-4 md:px-12 max-w-[1400px] mx-auto w-full text-gray-400 text-sm">
        <p className="mb-8 hover:underline cursor-pointer">Questions? Call 000-800-919-1743</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {["FAQ", "Help Centre", "Account", "Media Centre", "Investor Relations", "Jobs", "Ways to Watch", "Terms of Use", "Privacy", "Cookie Preferences", "Corporate Information", "Contact Us", "Speed Test", "Legal Notices", "Only on Netflix"].map(link => (
            <span key={link} className="hover:underline cursor-pointer">{link}</span>
          ))}
        </div>
        
        <div className="relative inline-block mb-6">
          <select className="bg-black text-white border border-gray-600 rounded px-4 py-1.5 appearance-none pr-8 cursor-pointer hover:border-gray-400 outline-none">
            <option>English</option>
            <option>हिन्दी</option>
          </select>
          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs pointer-events-none">▼</span>
        </div>
        
        <p>Netflix India</p>
        <p className="mt-4 text-xs">This page is protected by Google reCAPTCHA to ensure you're not a bot.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
