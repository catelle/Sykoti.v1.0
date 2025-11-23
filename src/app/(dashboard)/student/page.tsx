"use client"
import fetchHistoryItems from "@/app/action/fetchData";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselItem } from "@/components/ui/carousel";
import { auth, db } from "@/lib/firebaseSetup";
import { arrayUnion, collection, doc, increment, query, updateDoc, where } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import { useCollection } from "react-firebase-hooks/firestore";

const StudentPage = () => {
  const [role, setRole] = useState();
  const [isAdmin, setIsAdmin] = useState(false);
  const router = useRouter();
  const [user, loading, error] = useAuthState(auth);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentIndexh, setCurrentIndexh] = useState(0);
  const [items, setItems] = useState<temItem[]>([]);
  const carouselRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const [isAutoplayActive, setIsAutoplayActive] = useState(true); // New state for autoplay control
  const [isSmallScreen, setIsSmallScreen] = useState<boolean>(false);
  const [showCategories, setShowCategories] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const categoriesRef = useRef<HTMLDivElement>(null);

  // Default image for testimonies without images
  const DEFAULT_IMAGE = "/img/logo.png";
  
  // Get unique categories from items
  const categories = useMemo(() => {
    const allCategories = items
      .filter(item => item && item.storyCat)
      .map(item => item.storyCat);
    return Array.from(new Set(allCategories));
  }, [items]);

  // Handle click outside to close categories dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (categoriesRef.current && !categoriesRef.current.contains(event.target as Node)) {
        setShowCategories(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  useEffect(() => {
    // This will ensure code only runs in the browser, not on the server
    if (typeof window !== "undefined") {
      const handleResize = () => {
        setIsSmallScreen(window.innerWidth < 640); // Check if the screen is small
      };

      // Add event listener for window resize
      window.addEventListener("resize", handleResize);

      // Run the check on component mount
      handleResize();

      // Cleanup the event listener on unmount
      return () => window.removeEventListener("resize", handleResize);
    }
  }, []); 


  const images = [
    {
      url: "/img/logo.png",
      text: "Aide",
      title: "Vous avez un problème en ligne ?",
      description: "Nous sommes là pour vous, cliquez ce bouton !",
      link: "/list/forms/alert",
    },
    {
      url: "/img/logo.png",
      text: "Témoigner",
      title: "Victime de cybercrime ?",
      description: "Partagez votre expérience, prévenons la repétition.",
      link: "/list/forms/testimony",
    },
    {
      url: "/img/avatar.png",
      text: "Partager",
      title: "Un scam ou une arnaque se répend en ligne ?",
      description: "Partagez-le pour informer les autres",
      link: "/list/forms/scam",
    },
    {
      url: "/img/logo.png",
      text: "Voir pllus",
      title: "Devenez un Cyberambassadeur",
      description: "Formez vous à la sécurité en ligne, soyez un atout précieux.",
      link: "/cybera",
    },
  ];

  interface temItem {
    id: string;
    image: any;
    title: any;
    autor: any;
    date: any;
    conclusion: any;
    country: any;
    platform: any;
    storyCat: any;
    email: any;
    developpement: any;
    introduction: any;
    likecount: any;
    votecount: any;
    likes: any;
    votes: any;
  }

  // Autoplay Effect for main carousel
  useEffect(() => {
    if (isAutoplayActive) {
      const interval = setInterval(() => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
      }, 4000); // Change slides every 4 seconds

      return () => clearInterval(interval); // Clear interval on component unmount or autoplay stop
    }
  }, [isAutoplayActive]);
  
  // Autoplay Effect for testimonies carousel (desktop only) - one by one
  useEffect(() => {
    // Auto-scroll the testimonies carousel every 3 seconds
    const interval = setInterval(() => {
      handleNext(); // Use the circular navigation function (now moves one by one)
    }, 3000);
    
    return () => clearInterval(interval); // Clean up on unmount
  }, [items.length, selectedCategory]); // Re-initialize when items change or category changes

  // Fetch history items on component mount
  useEffect(() => {
    const loadHistoryItems = async () => {
      const historyItems = await fetchHistoryItems();
      setItems(historyItems); // Set the fetched items to state
    };
    loadHistoryItems(); // Call the fetch function
  }, []); // Empty dependency array means this effect runs once on mount

   const itemsPerView = isSmallScreen ? 2 : 3; // Show 1 item on small screens, 3 on larger screens

  const handlePrev = () => {
    setCurrentIndexh((prevIndex) => {
      // Circular navigation - go to end if at beginning
      if (prevIndex <= 0) {
        return Math.max(0, items.length - 1);
      }
      return prevIndex - 1; // Move one by one
    });
  };

  const handleNext = () => {
    setCurrentIndexh((prevIndex) => {
      // Circular navigation - go back to beginning if at end
      if (prevIndex >= items.length - itemsPerView) {
        return 0;
      }
      return prevIndex + 1; // Move one by one
    });
  };

  // Swipe handling with circular navigation
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartX.current) return;

    const currentTouchX = e.touches[0].clientX;
    const difference = currentTouchX - touchStartX.current;

    // Determine swipe direction and trigger circular navigation
    if (difference > 50) {
      handlePrev(); // Will handle circular navigation
      touchStartX.current = null; // reset to avoid repeated triggering
    } else if (difference < -50) {
      handleNext(); // Will handle circular navigation
      touchStartX.current = null; // reset to avoid repeated triggering
    }
  };

  const handleTouchEnd = () => {
    touchStartX.current = null;
  };

  const uid = user?.uid; // Get the authenticated user's UID

  const userQuery = uid
    ? query(collection(db, 'usersCollection'), where('__name__', '==', uid))
    : null; // Set to null if uid is not available

  const [userD] = useCollection(userQuery);

  useEffect(() => {
    if (userD && !userD.empty) {
      const userData = userD.docs[0]?.data();
      if (userData.client === "") {
        router.push("/teacher");
      } else {
        setIsAdmin(true);
      }
    }
  }, [user]); // Runs only when 'user' changes
  
  // Reset currentIndexh when category changes
  useEffect(() => {
    setCurrentIndexh(0);
  }, [selectedCategory]);

  const incrementViews = async (itemId: string, userId: string | "") => {
    try {
      const itemRef = doc(db, "historyCollection", itemId);
      await updateDoc(itemRef, {
        votes: arrayUnion(userId),
        voteCount: increment(1),
      });
   //   console.log("View count incremented successfully");
    } catch (error) {
    //  console.error("Failed to increment views", error);
    }
  };

  const handleItemClick = async (event: React.MouseEvent, item: temItem) => {
    const userId = user?.uid;

    if (!userId) {
      //console.error("User must be logged in to perform this action.");
      return;
    }

    if (!item.votes) {
      item.votes = [];
    }
    
    if (!item.votes.includes(userId)) {
      item.votes.push(userId);
      await incrementViews(item.id, userId);
     // console.log(`${userId} viewed item ${item.id}`);
    }
    

    router.push(`/list/detailsView?id=${item.id}`);
  };

  return (
    <div className="h-full overflow-hidden flex flex-col pb-0">
    <div
      className="relative z-10"
      onMouseEnter={() => setIsAutoplayActive(false)} // Stop autoplay when mouse enters
      onMouseLeave={() => setIsAutoplayActive(true)} // Resume autoplay when mouse leaves
    >
      <Carousel style={{ borderRadius: '15px' }} className="flex flex-col xl:flex-row gap-4 z-10">
        {images.map((image, index) => (
          <CarouselItem
            key={index}
            className={index === currentIndex ? "block" : "hidden"}
          >
            <div
              className="relative h-[300px] xl:h-[400px] w-full bg-cover bg-center rounded-md"
              style={{ backgroundImage: `url(${image.url})` }}
            >
              <div className="absolute inset-0 bg-black bg-opacity-50 flex flex-col justify-center items-center text-center text-white p-4">
                <h2 className="text-2xl font-semibold mb-4">{image.title}</h2>
                <p className="mb-4">{image.description}</p>
                <Button
                  className="bg-white rounded text-black hover:bg-gray-200"
                  onClick={() => (window.location.href = image.link)}
                >
                  {image.text}
                </Button>
              </div>
            </div>
          </CarouselItem>
        ))}
      </Carousel>
    </div>
    
    <div className="relative p-4 dark:bg-gray-800 dark:text-white">
    <h2 className="hidden md:block text-2xl font-semibold mb-6"> Témoignages inspirants</h2>

      <div className="mt-4 mb-4 flex justify-between sm:flex hidden">
        <div className="flex gap-2 relative">
          <Button onClick={handlePrev} className="bg-gray-500 text-white rounded-full">
            ←
          </Button>
          <Button 
            onClick={() => setShowCategories(!showCategories)} 
            className="bg-yellow-500 text-white rounded-full"
          >
            {selectedCategory ? "×" : "..."}
          </Button>
          
          {/* Categories dropdown */}
          {showCategories && (
            <div 
              ref={categoriesRef}
              className="absolute top-12 left-0 bg-white dark:bg-gray-800 shadow-lg rounded-md p-2 z-20 min-w-full"
            >
              <div className="flex flex-wrap gap-2">
                {categories.map(category => (
                  <button
                    key={category}
                    onClick={() => {
                      setSelectedCategory(category);
                      setShowCategories(false);
                    }}
                    className="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded-full text-sm hover:bg-gray-300 dark:hover:bg-gray-600"
                  >
                    {category}
                  </button>
                ))}
                <button
                  onClick={() => {
                    setSelectedCategory(null);
                    setShowCategories(false);
                  }}
                  className="px-3 py-1 bg-gray-300 dark:bg-gray-600 rounded-full text-sm hover:bg-gray-400 dark:hover:bg-gray-500"
                >
                  Tous
                </button>
              </div>
            </div>
          )}
        </div>
        <Button onClick={handleNext} className="bg-gray-500 text-white rounded-full">
          →
        </Button>
      </div>
    </div>
  
    <div className="flex-grow overflow-hidden">
      {/* Desktop view */}
      <div className="hidden sm:block">
        <div
          ref={carouselRef}
          className="flex gap-4 w-full overflow-hidden transition-all duration-500"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {items
            .filter(item => item && (!selectedCategory || item.storyCat === selectedCategory))
            .slice(currentIndexh, currentIndexh + itemsPerView)
            .map((item) => (
            <div
              key={item.id}
              className={`flex-shrink-0 ${itemsPerView === 2 ? "w-1/2" : "w-1/3"} p-2`}
              onClick={(event) => handleItemClick(event, item)}
            >
              <div
                className="relative h-[280px] bg-cover bg-center rounded-md cursor-pointer"
                style={{ backgroundImage: `url(${item.image || DEFAULT_IMAGE})` }}
              >
                {/* Black transparent overlay */}
                <div className="absolute inset-0 bg-black opacity-40 rounded-md" />
                {/* Title centered on top of the image */}
                <p className="absolute inset-0 text-center text-white font-semibold flex items-center justify-center p-2">
                  {item.title}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Mobile view - vertical scrolling showing ALL testimonies */}
      <div className="sm:hidden overflow-y-auto flex-grow">
        <div className="flex justify-between items-center px-2 mb-2 relative">
          <h3 className="text-sm font-medium">{selectedCategory || "Tous les témoignages"}</h3>
          <Button 
            onClick={() => setShowCategories(!showCategories)} 
            className="bg-[#f7ed87] text-white rounded-full h-8 w-8 flex items-center justify-center p-0"
          >
            {selectedCategory ? "×" : "..."}
          </Button>
          
          {/* Categories dropdown for mobile */}
          {showCategories && (
            <div 
              ref={categoriesRef}
              className="absolute right-0 top-full mt-1 bg-white dark:bg-gray-800 shadow-lg rounded-md p-2 z-20 w-sm"
            >
              <div className="flex flex-col gap-2 max-h-[200px] overflow-y-auto">
                {categories.map(category => (
                  <button
                    key={category}
                    onClick={() => {
                      setSelectedCategory(category);
                      setShowCategories(false);
                    }}
                    className="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded-full text-sm hover:bg-gray-300 dark:hover:bg-gray-600"
                  >
                    {category}
                  </button>
                ))}
                <button
                  onClick={() => {
                    setSelectedCategory(null);
                    setShowCategories(false);
                  }}
                  className="px-3 py-1 bg-gray-300 dark:bg-gray-600 rounded-full text-sm hover:bg-gray-400 dark:hover:bg-gray-500"
                >
                  Tous
                </button>
              </div>
            </div>
          )}
        </div>
        <div className="assignment-list">
          {/* Show ALL testimonies, not just the ones in the carousel */}
          {items
            .filter(item => item && (!selectedCategory || item.storyCat === selectedCategory))
            .map((item) => (
            <div 
              key={item.id}
              className="assignment-item flex items-center border-b border-gray-200 dark:border-gray-700 p-4 hover:bg-lamaPurpleLight dark:hover:bg-lamaPurpleDark"
              onClick={(event) => handleItemClick(event, item)}
            >
              <div 
                className="w-12 h-12 rounded-md bg-cover bg-center flex-shrink-0 mr-4"
                style={{ backgroundImage: `url(${item.image || DEFAULT_IMAGE})` }}
              />
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{item.title}</h3>
                <p className="text-gray-500 dark:text-gray-400">{item.storyCat || "Témoignage"}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
  );
};

export default StudentPage;
