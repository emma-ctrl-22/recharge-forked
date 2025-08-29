import { useState, useEffect } from "react";
import { useLocation, useNavigate,NavLink } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { BASE_URL } from "../utils/config";
import { BiLogOutCircle } from "react-icons/bi";

interface Draw {
  id: number;
  draw_name: string;
  ///,///,///
}

interface DrawState {
  draw: Draw;
  eligible_points: number;
}

interface DisplayNumber {
  value: string;
  id: string;
}

interface ReelProps {
  index: number;
  isSpinning: boolean;
  finalValue?: string;
  participants: string[];
}
// Helper function to generate random MSISDNs for animation
const generateRandomMSISDN = (): string => {
  // Use your number pattern (e.g., if all numbers start with 231)
  const prefix = "231";
  const suffix = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10)).join('');
  return prefix + suffix;
};
const DrawReel = ({ index, isSpinning, finalValue, participants }: ReelProps): JSX.Element => {
  const [displayNumbers, setDisplayNumbers] = useState<DisplayNumber[]>(
    Array.from({ length: 10 }, (_, i) => ({
      value: generateRandomMSISDN(),
      id: `${i}-${Math.random()}`
    }))
  );

  useEffect(() => {
    const updateDisplayNumbers = (): void => {
      setDisplayNumbers(prev => {
        const newValue = participants.length > 0
          ? participants[Math.floor(Math.random() * participants.length)]
          : generateRandomMSISDN();

        const newNumbers = [...prev];
        newNumbers.unshift({
          value: newValue,
          id: `${Date.now()}-${Math.random()}`
        });
        newNumbers.pop();
        return newNumbers;
      });
    };

    if (isSpinning) {
      const interval = setInterval(updateDisplayNumbers, 50 + (index * 10));
      return ():void => clearInterval(interval);
    }

    // Set final value when spinning stops
    if (!isSpinning && finalValue) {
      const newNumbers = Array.from({ length: 10 }, () => ({
        value: finalValue,
        id: `final-${Math.random()}`
      }));
      setDisplayNumbers(newNumbers);
    }

    return ():void => {}; // Explicit return for cleanup
  }, [isSpinning, finalValue, index, participants]);

  return (
    <motion.div
      className="relative w-40 h-48 bg-gray-900 rounded-lg overflow-hidden border-4 border-yellow-500 shadow-xl"
      initial={false}
    >
      {/* Gradient overlays for reel effect */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-yellow-500/10 to-transparent pointer-events-none" />

      {/* Numbers display */}
      <div className="relative h-full">
        <AnimatePresence>
          {displayNumbers.map((number, idx) => (
            <motion.div
              key={number.id}
              className="absolute w-full h-16 flex items-center justify-center text-xl font-mono font-bold text-white"
              initial={{ y: idx * 64 }}
              animate={{ y: idx * 64 }}
              exit={{ y: -64 }}
              transition={{ type: 'tween', duration: 0.1 }}
            >
              {number.value}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Fade effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 w-full h-1/3 bg-gradient-to-b from-gray-900 to-transparent" />
        <div className="absolute bottom-0 w-full h-1/3 bg-gradient-to-t from-gray-900 to-transparent" />
      </div>
    </motion.div>
  );
};

const Winners = (): JSX.Element => {
  const location = useLocation();
  const navigate = useNavigate();
  const { draw, eligible_points } = location.state as DrawState;
  console.log(draw, "the draw");
  const [winners, setWinners] = useState<string[]>([]);
  const [savedWinners, setSavedWinners] = useState<string[]>([]);
  const [remainingWinners, setRemainingWinners] = useState<number>(draw.number_of_winners);
  const [allParticipants, setAllParticipants] = useState<string[]>([]);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [totalParticipants, setTotalParticipants] = useState<number>(0);
  const [animationKey, setAnimationKey] = useState<number>(0);

  // Fetch eligible participants on mount
  useEffect(() => {
    const fetchParticipants = async (): Promise<void> => {
      try {
        const county = draw.draw_setting === "County"
          ? draw.r_c_name.split(" ").slice(0, -1).join(" ")
          : null;

        console.log("Fetching with params:", {
          minPoints: eligible_points,
          numberOfWinners: draw.number_of_winners,
          county
        });

        const response = await window.api.getDrawParticipants({
          minPoints: eligible_points,
          county
        });

        if (response.success && Array.isArray(response.participants)) {
          console.log(`Received ${response.participants.length} participants`);
          console.log(response.participants,'eliginle people');
          const participantNumbers = response.participants.map(p => p.toString());

          setAllParticipants(participantNumbers);
          setTotalParticipants(participantNumbers.length);
          toast.success(`Found ${participantNumbers.length} eligible participants`);
        } else {
          console.error("Invalid response format:", response);
          toast.error("Failed to fetch eligible participants");
        }
      } catch (error) {
        console.error("Error fetching participants:", error);
        toast.error("Error fetching participants");
      }
    };

    fetchParticipants();
  }, [draw, eligible_points]);

  const getRandomMSISDN = (participants: string[]): string => {
    // If we have participants, return a random one
    if (participants.length > 0) {
      return participants[Math.floor(Math.random() * participants.length)];
    }
    // If no participants, generate a random number following our pattern
    return generateRandomMSISDN();
  };

  // Update the useEffect for animation
  useEffect(() => {
    if (isDrawing && allParticipants.length > 0) {
      let speed = 50; // Start fast
      const startTime: number = Date.now();
      const duration = 5000; // 5 seconds total

      const interval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const progress = elapsed / duration;

        // Slow down gradually
        speed = Math.max(50, Math.floor(50 + (progress * 200)));

        // More dramatic shuffling
        const randomValues = Array(remainingWinners)
          .fill(null)
          .map(() => {
            // Add some visual variety with dashes and spaces
            if (Math.random() < progress * 0.3) {
              return "--------";
            }
            return getRandomMSISDN(allParticipants);
          });

        console.log(randomValues)

        // Trigger mini confetti during spinning
        if (Math.random() < 0.1) {
          confetti({
            particleCount: 20,
            spread: 30,
            origin: { y: 0.5, x: Math.random() },
            colors: ["#FFD700", "#FFA500"]
          });
        }
      }, speed);

      return ():void => clearInterval(interval);
    }
    return ():void => {};
  }, [isDrawing, allParticipants, remainingWinners]);

  // Helper functions with proper types
  const shuffleArray = (array: string[]): string[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  // Update handlers with proper types
  const handleStartDraw = (): void => {
    if (allParticipants.length < remainingWinners) {
      toast.error("Not enough eligible participants");
      return;
    }

    setIsDrawing(true);
    setAnimationKey((prevKey) => prevKey + 1);
    setTimeout(() => {
      setIsDrawing(false);
      pickWinners();
    }, 5000);
  };

  // Enhanced winner reveal
  // Update the pickWinners function:
  const pickWinners = (): void => {
    const newWinners = shuffleArray(allParticipants).slice(0, remainingWinners);
    setWinners(newWinners);

    // Create a more dramatic celebration effect
    const duration = 2000;
    const end = Date.now() + duration;

    const frame = ():void => {
      confetti({
        particleCount: 100,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.6 },
        colors: ["#FF69B4", "#4CAF50", "#FF4500", "#9C27B0", "#FFD700"]
      });

      confetti({
        particleCount: 100,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.6 },
        colors: ["#FF69B4", "#4CAF50", "#FF4500", "#9C27B0", "#FFD700"]
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    frame();
  };

  const handleAddWinner = (msisdn: string):void => {
    if (savedWinners.length < draw.number_of_winners) {
      setSavedWinners(prev => [...prev, msisdn]);
      setWinners(prev => prev.filter(winner => winner !== msisdn));
      setRemainingWinners(prev => prev - 1);

      // Enhanced celebration
      const duration = 15 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

      const randomInRange = (min: number, max: number):number => Math.random() * (max - min) + min;

      const interval: NodeJS.Timeout = setInterval(() => {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);

        confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
        });
        confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
        });
      }, 250);
    }
  };

  const handleRerunDraw = (): void => {
    if (allParticipants.length < remainingWinners) {
      toast.error("Not enough eligible participants");
      return;
    }

    setIsDrawing(true);
    setAnimationKey((prevKey) => prevKey + 1);
    setTimeout(() => {
      setIsDrawing(false);
      pickWinners();
    }, 5000);
  };

  const handleEndDraw = async (): Promise<void> => {
    if (savedWinners.length === 0) {
      toast.error("No winners selected");
      return;
    }

    const winners = savedWinners.map((msisdn) => ({
      msisdn,
      draw_id: draw.id,
      prize_id: draw.price_selection // Add prize ID for each winner
    }));

    try {
      const response = await fetch(`${BASE_URL}/winners`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ winners }) // Send winners array
      });
console.log(response,'the api response')
      if (!response.ok) {
        throw new Error("Failed to save winners");
      }

      toast.success("Draw has ended and winners have been saved.");
      setTimeout(() => {
        navigate("/app/dashboard");
      }, 2000);
    } catch (error) {
      toast.error(
        `Error saving winners: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="w-full p-6 bg-yellow-400 min-h-screen text-white"
    >
      <Toaster />
      <NavLink to="/app/dashboard" className={"text-gray-900 flex flex-row gap-2 top-12 absolute"}>
        <BiLogOutCircle size={24}/> <h1>Back</h1>
      </NavLink>

      <motion.div
        className="text-lg text-black text-center mb-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <span className="font-semibold">Eligible Participants:</span>{' '}
        <span className="bg-white bg-opacity-50 px-3 py-1 rounded-full">
          {totalParticipants.toLocaleString()}
        </span>
      </motion.div>

      <motion.h2
        className="text-4xl font-bold mb-6 text-center text-black"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
        {draw.draw_name} - Winners Draw
      </motion.h2>

      <motion.div
        className="mb-8 p-6 bg-white bg-opacity-20 rounded-lg shadow-lg backdrop-blur-md"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex justify-center space-x-4">
          <motion.div className="mb-8 p-6 bg-white bg-opacity-20 rounded-lg shadow-lg backdrop-blur-md">
            <div className="flex justify-center space-x-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={animationKey}
                  className="flex justify-center space-x-4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  {Array.from({ length: remainingWinners }).map((_, index) => (
                    <DrawReel
                      key={index}
                      index={index}
                      isSpinning={isDrawing}
                      finalValue={winners[index]}
                      participants={allParticipants}
                    />
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
        {remainingWinners > 0 && (
          <motion.div
            className="mt-6 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleStartDraw}
              disabled={isDrawing}
              className="py-2 px-4 bg-gray-800 text-white rounded hover:bg-blue-600 transition-colors duration-200 disabled:opacity-50"
            >
              {isDrawing ? 'Drawing...' : 'Start Draw'}
            </motion.button>
          </motion.div>
        )}
      </motion.div>

      <motion.div
        className="mb-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
      >
        <h2 className="text-2xl font-bold mb-4 text-black">Winners</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {winners.map((winner, idx) => (
            <motion.div
              key={idx}
              className="bg-white bg-opacity-20 p-4 rounded-lg shadow-lg backdrop-blur-md"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20, delay: idx * 0.1 }}
            >
              <p className="text-xl mb-2 text-black">{winner}</p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleAddWinner(winner)}
                className="py-1 px-3 bg-gray-800 text-white rounded hover:bg-green-600 transition-colors duration-200"
              >
                Add Winner
              </motion.button>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <motion.div
        className="mb-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
      >
        <h2 className="text-2xl font-bold mb-4 text-black">Saved Winners</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {savedWinners.map((savedWinner, idx) => (
            <motion.div
              key={idx}
              className="bg-white bg-opacity-20 p-4 rounded-lg shadow-lg backdrop-blur-md"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <p className="text-xl text-black">{savedWinner}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <motion.div
        className="mt-6 flex justify-center space-x-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1 }}
      >
        {remainingWinners > 0 && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleRerunDraw}
            disabled={isDrawing}
            className="py-2 px-4 bg-yellow-500 text-black rounded hover:bg-yellow-600 transition-colors duration-200 disabled:opacity-50"
          >
            Rerun Draw
          </motion.button>
        )}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleEndDraw}
          className="py-2 px-4 bg-red-500 text-black rounded hover:bg-red-600 transition-colors duration-200"
        >
          End Draw
        </motion.button>
      </motion.div>
    </motion.div>
  )
};

export default Winners;
