// src/components/common/EmojiPicker.jsx
import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X } from "lucide-react"; 
const allEmojis = [
  // Smileys & People (with keywords for search)
  { emoji: "😀", keywords: ["grinning", "face", "smile", "happy"] },
  { emoji: "😃", keywords: ["grinning", "eyes", "smile", "happy", "big"] },
  { emoji: "😄", keywords: ["grinning", "sweat", "smile", "happy", "nervous"] },
  { emoji: "😂", keywords: ["tears", "joy", "laughing", "cry", "lol"] },
  { emoji: "😊", keywords: ["blushing", "smile", "happy"] },
  { emoji: "😇", keywords: ["angel", "halo", "innocent", "smile"] },
  { emoji: "🤔", keywords: ["thinking", "face", "pondering"] },
  { emoji: "😍", keywords: ["heart", "eyes", "love", "crush"] },
  { emoji: "🥳", keywords: ["party", "face", "celebration"] },
  { emoji: "🥺", keywords: ["pleading", "face", "sad", "cute"] },
  { emoji: "🤩", keywords: ["star-struck", "star", "eyes"] },
  { emoji: "😎", keywords: ["smiling", "sunglasses", "cool"] },
  { emoji: "🤓", keywords: ["nerd", "glasses", "geek"] },
  { emoji: "😏", keywords: ["smirking", "face", "sarcasm"] },
  { emoji: "😒", keywords: ["unamused", "face"] },
  { emoji: "😩", keywords: ["weary", "face", "tired"] },
  { emoji: "😭", keywords: ["loudly", "crying", "sad"] },
  { emoji: "😱", keywords: ["face", "screaming", "fear"] },
  { emoji: "🤯", keywords: ["exploding", "head", "mind", "blown"] },
  { emoji: "🥴", keywords: ["woozy", "face", "drunk"] },
  { emoji: "👨‍💻", keywords: ["man", "computer", "coder", "developer"] },
  { emoji: "👩‍💻", keywords: ["woman", "computer", "coder", "developer"] },

  // Animals & Nature
  { emoji: "🐶", keywords: ["dog", "pet", "animal", "puppy"] },
  { emoji: "🐱", keywords: ["cat", "pet", "animal", "kitty"] },
  { emoji: "🐼", keywords: ["panda", "bear", "animal"] },
  { emoji: "🦊", keywords: ["fox", "animal"] },
  { emoji: "🐻", keywords: ["bear", "animal"] },
  { emoji: "🦁", keywords: ["lion", "animal", "king"] },
  { emoji: "🐅", keywords: ["tiger", "animal"] },
  { emoji: "🌿", keywords: ["herb", "plant", "nature"] },
  { emoji: "🌳", keywords: ["deciduous", "tree", "nature"] },
  { emoji: "🌸", keywords: ["cherry", "blossom", "flower"] },
  { emoji: "🦋", keywords: ["butterfly", "insect"] },
  { emoji: "🐝", keywords: ["bee", "insect", "honey"] },
  { emoji: "🌻", keywords: ["sunflower", "flower"] },
  { emoji: "🌍", keywords: ["earth", "globe", "world"] },
  { emoji: "🌞", keywords: ["sun", "morning"] },
  { emoji: "🌧️", keywords: ["cloud", "rain"] },

  // Food & Drink
  { emoji: "🍔", keywords: ["hamburger", "burger", "fast", "food"] },
  { emoji: "🍟", keywords: ["fries", "chips", "potato"] },
  { emoji: "🍕", keywords: ["pizza", "slice", "food"] },
  { emoji: "🌮", keywords: ["taco", "mexican", "food"] },
  { emoji: "🍣", keywords: ["sushi", "japanese", "food"] },
  { emoji: "🍦", keywords: ["ice", "cream", "dessert"] },
  { emoji: "🍩", keywords: ["doughnut", "donut", "dessert"] },
  { emoji: "☕", keywords: ["coffee", "cup", "drink"] },
  { emoji: "🥛", keywords: ["milk", "glass", "drink"] },
  { emoji: "🍎", keywords: ["red", "apple", "fruit"] },
  { emoji: "🍓", keywords: ["strawberry", "fruit"] },
  { emoji: "🥦", keywords: ["broccoli", "vegetable"] },
  { emoji: "🍝", keywords: ["spaghetti", "pasta"] },
  { emoji: "🍞", keywords: ["bread", "loaf"] },
  { emoji: "🧀", keywords: ["cheese", "wedge"] },

  // Activity
  { emoji: "⚽", keywords: ["soccer", "football", "ball"] },
  { emoji: "🏀", keywords: ["basketball", "ball"] },
  { emoji: "🏈", keywords: ["american", "football", "ball"] },
  { emoji: "⚾", keywords: ["baseball", "ball"] },
  { emoji: "🎾", keywords: ["tennis", "ball"] },
  { emoji: "🏋️", keywords: ["weight", "lifting", "workout"] },
  { emoji: "🚴", keywords: ["biking", "cyclist"] },
  { emoji: "🧘", keywords: ["yoga", "meditation"] },
  { emoji: "🎮", keywords: ["video", "game", "controller"] },
  { emoji: "🎤", keywords: ["microphone", "singing"] },
  { emoji: "🎨", keywords: ["art", "palette", "drawing"] },
  { emoji: "🎵", keywords: ["musical", "note", "music"] },

  // Travel & Places
  { emoji: "🚗", keywords: ["car", "automobile", "vehicle"] },
  { emoji: "✈️", keywords: ["airplane", "plane", "flight"] },
  { emoji: "🚆", keywords: ["train", "railway"] },
  { emoji: "🚢", keywords: ["ship", "boat", "ferry"] },
  { emoji: "🏠", keywords: ["house", "home", "building"] },
  { emoji: "🏢", keywords: ["office", "building", "skyscraper"] },
  { emoji: "🌆", keywords: ["cityscape", "dusk", "skyline"] },
  { emoji: "🏖️", keywords: ["beach", "umbrella", "sand"] },
  { emoji: "⛰️", keywords: ["mountain", "nature"] },
  { emoji: "📍", keywords: ["round", "pushpin", "location"] },
  { emoji: "🗺️", keywords: ["map", "world"] },

  // Objects
  { emoji: "⌚", keywords: ["watch", "clock", "time"] },
  { emoji: "📱", keywords: ["mobile", "phone", "cell"] },
  { emoji: "💻", keywords: ["laptop", "computer"] },
  { emoji: "💡", keywords: ["light", "bulb", "idea"] },
  { emoji: "📚", keywords: ["books", "library"] },
  { emoji: "🖊️", keywords: ["pen", "writing"] },
  { emoji: "✂️", keywords: ["scissors", "cut"] },
  { emoji: "💰", keywords: ["money", "bag", "cash"] },
  { emoji: "🔑", keywords: ["key", "lock"] },
  { emoji: "⚙️", keywords: ["gear", "cog", "settings"] },
  { emoji: "🛒", keywords: ["shopping", "cart"] },
  { emoji: "🎁", keywords: ["wrapped", "gift", "present"] },

  // Symbols
  { emoji: "❤️", keywords: ["heart", "love", "red"] },
  { emoji: "✨", keywords: ["sparkles", "star", "shine"] },
  { emoji: "✔️", keywords: ["check", "mark", "correct"] },
  { emoji: "❌", keywords: ["cross", "mark", "x"] },
  { emoji: "⁉️", keywords: ["exclamation", "question"] },
  { emoji: "💯", keywords: ["hundred", "score", "perfect"] },
  { emoji: "💡", keywords: ["light", "bulb", "idea"] },
  { emoji: "⬆️", keywords: ["up", "arrow"] },
  { emoji: "⬇️", keywords: ["down", "arrow"] },
  { emoji: "➡️", keywords: ["right", "arrow"] },
  { emoji: "⬅️", keywords: ["left", "arrow"] },
];

const emojiCategories = [
  { name: "Frequently Used", key: "frequently-used" },
  { name: "Smileys & People", key: "smileys-people" },
  { name: "Animals & Nature", key: "animals-nature" },
  { name: "Food & Drink", key: "food-drink" },
  { name: "Activity", key: "activity" },
  { name: "Travel & Places", key: "travel-places" },
  { name: "Objects", key: "objects" },
  { name: "Symbols", key: "symbols" },
];

const getCategorizedEmojis = () => {
  const categories = {};
  emojiCategories.forEach(cat => {
    if (cat.key !== "frequently-used") {
      categories[cat.key] = [];
    }
  });

  let smileysCount = 0;
  let animalsCount = 0;
  let foodCount = 0;
  let activityCount = 0;
  let travelCount = 0;
  let objectsCount = 0;
  let symbolsCount = 0;

  allEmojis.forEach(emojiObj => {
    if (emojiObj.keywords.includes("face") || emojiObj.keywords.includes("people") || emojiObj.keywords.includes("smile")) {
      if (smileysCount < 25) {
        categories["smileys-people"].push(emojiObj);
        smileysCount++;
      }
    } else if (emojiObj.keywords.includes("animal") || emojiObj.keywords.includes("nature") || emojiObj.keywords.includes("plant")) {
      if (animalsCount < 20) {
        categories["animals-nature"].push(emojiObj);
        animalsCount++;
      }
    } else if (emojiObj.keywords.includes("food") || emojiObj.keywords.includes("drink") || emojiObj.keywords.includes("dessert")) {
      if (foodCount < 20) {
        categories["food-drink"].push(emojiObj);
        foodCount++;
      }
    } else if (emojiObj.keywords.includes("ball") || emojiObj.keywords.includes("game") || emojiObj.keywords.includes("sport") || emojiObj.keywords.includes("workout")) {
      if (activityCount < 20) {
        categories["activity"].push(emojiObj);
        activityCount++;
      }
    } else if (emojiObj.keywords.includes("car") || emojiObj.keywords.includes("plane") || emojiObj.keywords.includes("travel") || emojiObj.keywords.includes("building") || emojiObj.keywords.includes("city")) {
      if (travelCount < 20) {
        categories["travel-places"].push(emojiObj);
        travelCount++;
      }
    } else if (emojiObj.keywords.includes("object") || emojiObj.keywords.includes("tool") || emojiObj.keywords.includes("computer") || emojiObj.keywords.includes("phone")) {
      if (objectsCount < 20) {
        categories["objects"].push(emojiObj);
        objectsCount++;
      }
    } else if (emojiObj.keywords.includes("symbol") || emojiObj.keywords.includes("heart") || emojiObj.keywords.includes("arrow")) {
      if (symbolsCount < 20) {
        categories["symbols"].push(emojiObj);
        symbolsCount++;
      }
    }
  });

  if (categories["smileys-people"].length === 0) categories["smileys-people"] = allEmojis.slice(0, 10);
  if (categories["animals-nature"].length === 0) categories["animals-nature"] = allEmojis.slice(10, 20);
  if (categories["food-drink"].length === 0) categories["food-drink"] = allEmojis.slice(20, 30);
  if (categories["activity"].length === 0) categories["activity"] = allEmojis.slice(30, 40);
  if (categories["travel-places"].length === 0) categories["travel-places"] = allEmojis.slice(40, 50);
  if (categories["objects"].length === 0) categories["objects"] = allEmojis.slice(50, 60);
  if (categories["symbols"].length === 0) categories["symbols"] = allEmojis.slice(60, 70);

  return categories;
};


const EmojiPicker = ({ onSelectEmoji, onClose }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [frequentlyUsed, setFrequentlyUsed] = useState([]);
  const pickerRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const categoryRefs = useRef({});

  const categorizedEmojis = useMemo(() => getCategorizedEmojis(), []);

  const filteredEmojis = useMemo(() => {
    if (!searchTerm) {
      const all = { ...categorizedEmojis };
      if (frequentlyUsed.length > 0) {
        all["frequently-used"] = frequentlyUsed.map(emoji => ({ emoji, keywords: [] }));
      }
      return all;
    }

    const lowerCaseSearchTerm = searchTerm.toLowerCase();
    const filtered = {};

    const matchedEmojis = allEmojis.filter(emojiObj =>
      emojiObj.keywords.some(keyword => keyword.includes(lowerCaseSearchTerm)) ||
      emojiObj.emoji.includes(lowerCaseSearchTerm)
    );

    filtered["search-results"] = matchedEmojis;

    return filtered;
  }, [searchTerm, categorizedEmojis, frequentlyUsed]);

  useEffect(() => {
    const storedFrequentlyUsed = JSON.parse(localStorage.getItem('frequentlyUsedEmojis') || '[]');
    setFrequentlyUsed(storedFrequentlyUsed);

    const handleClickOutside = (event) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target)) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  const handleEmojiClick = useCallback((emoji) => {
    onSelectEmoji(emoji);
    setFrequentlyUsed(prev => {
      const updated = [{ emoji, keywords: [] }, ...prev.filter(e => e.emoji !== emoji)].slice(0, 20);
      localStorage.setItem('frequentlyUsedEmojis', JSON.stringify(updated));
      return updated;
    });
  }, [onSelectEmoji]);

  const scrollToCategory = useCallback((categoryKey) => {
    const element = categoryRefs.current[categoryKey];
    if (element && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: element.offsetTop - scrollContainerRef.current.offsetTop,
        behavior: "smooth",
      });
    }
  }, []);

  const currentCategories = useMemo(() => {
    if (searchTerm) {
      return filteredEmojis["search-results"]?.length > 0
        ? [{ name: "Search Results", key: "search-results" }]
        : []; }
    return emojiCategories.filter(category => {
      if (category.key === "frequently-used") {
        return frequentlyUsed.length > 0;
      }
      return categorizedEmojis[category.key] && categorizedEmojis[category.key].length > 0;
    });
  }, [searchTerm, filteredEmojis, emojiCategories, categorizedEmojis, frequentlyUsed]);


  return (
    <motion.div
      ref={pickerRef}
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ duration: 0.1 }}
      className="absolute bottom-full left-4 mr-4 mb-2 w-full max-w-[345px] lg:max-w-[375px] h-[400px] sm:h-[450px]
                 bg-white dark:bg-[#1A1D21] rounded-xl shadow-2xl border border-gray-200 dark:border-[#2A2D30]
                 p-3 z-50 flex flex-col overflow-hidden"
    >
      <div className="relative mb-3 flex-shrink-0">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" size={16} />
        <input
          type="text"
          placeholder="Search all emoji"
          className="w-full pl-9 pr-3 py-2 rounded-lg bg-gray-100 dark:bg-[#2C2F33] text-gray-800 dark:text-gray-200
                     border border-transparent focus:border-blue-500 dark:focus:border-[#007AFF] focus:outline-none text-sm
                     placeholder-gray-500 dark:placeholder-gray-400 shadow-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {!searchTerm && (
        <div className="flex flex-wrap gap-1 mb-3 pb-2 border-b border-gray-200 dark:border-[#2A2D30] flex-shrink-0
                        overflow-x-auto custom-scrollbar-horizontal whitespace-nowrap">
          {currentCategories.map(category => (
            <button
              key={category.key}
              onClick={() => scrollToCategory(category.key)}
              className="px-3 py-1 text-xs rounded-full bg-gray-100 text-gray-700 font-medium
                         hover:bg-gray-200 dark:bg-[#2F3235] dark:text-gray-300 dark:hover:bg-[#3E4044]
                         transition-colors shrink-0" 
            >
              {category.name}
            </button>
          ))}
        </div>
      )}


      {/* Emoji Scrollable Area */}
      <div ref={scrollContainerRef}
           className="overflow-y-auto overflow-hidden scrollbar">
        {currentCategories.map((category) => {
          const emojisToDisplay = searchTerm
            ? filteredEmojis[category.key]
            : (category.key === "frequently-used" ? frequentlyUsed : categorizedEmojis[category.key]);

          if (!emojisToDisplay || emojisToDisplay.length === 0) {
            return null;
          }

          return (
            <div key={category.key} ref={el => categoryRefs.current[category.key] = el} className="mb-4">
              <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2 px-1 sticky top-0
                             bg-white dark:bg-[#1A1D21] py-1.5 z-10 -mx-1 -mt-1 rounded-t-lg">
                {category.name}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {emojisToDisplay.map((emojiObj, index) => (
                  <button
                    key={`${category.key}-${emojiObj.emoji}-${index}`}
                    onClick={() => handleEmojiClick(emojiObj.emoji)}
                    className="p-1.5 text-2xl sm:text-2xl md:text-3xl flex items-center justify-center rounded-md
                               hover:bg-gray-200 dark:hover:bg-[#3E4044] transition-colors
                               focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-[#007AFF]"
                    title={emojiObj.emoji} 
                  >
                    {emojiObj.emoji}
                  </button>
                ))}
              </div>
            </div>
          );
        })}

        {searchTerm && filteredEmojis["search-results"]?.length === 0 && (
          <div className="text-center text-gray-500 dark:text-gray-400 py-6 text-sm">
            No emojis found for "{searchTerm}". Try a different keyword!
          </div>
        )}
      </div>

      <div className="flex justify-between items-center pt-3 border-t border-gray-200 dark:border-[#2A2D30]
                     mt-auto flex-shrink-0">
        <span className="text-xs text-gray-500 dark:text-gray-400 opacity-80">
          Powered by Emoji Deluxe™
        </span>
        <button className="px-3 py-1.5 rounded-full text-xs font-medium
                           bg-gray-100 text-gray-700 hover:bg-gray-200
                           dark:bg-[#2F3235] dark:text-gray-300 dark:hover:bg-[#3E4044]
                           transition-colors flex items-center gap-1">
          <span role="img" aria-label="skin tone hand">✋</span> Skin Tone
        </button>
      </div>
    </motion.div>
  );
};

export default EmojiPicker;