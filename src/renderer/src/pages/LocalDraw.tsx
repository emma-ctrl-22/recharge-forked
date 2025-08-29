import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import confetti from 'canvas-confetti';
import { BiLogOutCircle } from "react-icons/bi";
import { NavLink } from 'react-router-dom'
import { read, utils } from 'xlsx';

interface JackpotProps {
/////,
////,
////
}

interface DisplayNumber {
  value: string;
  id: string;
}

const COLORS = ['#FF69B4', '#4CAF50', '#FF4500', '#9C27B0', '#FFD700'];

const generateFakeNumber = (): string => {
  const prefix = "23188";
  const suffix = Array.from({ length: 7 }, () => Math.floor(Math.random() * 10)).join('');
  return prefix + suffix;
};

const LocalDraw = (): JSX.Element => {
  const [msisdns, setMsisdns] = useState<string[]>([]);
  const [numWinners, setNumWinners] = useState<number>(3);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [winners, setWinners] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [reelNumbers, setReelNumbers] = useState<string[]>([]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      let numbers: string[] = [];

      if (file.name.endsWith('.xlsx')) {
        // Handle Excel files
        const buffer = await file.arrayBuffer();
        const workbook = read(buffer, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const data = utils.sheet_to_json(firstSheet, { header: 1 });
        numbers = data.flat().filter(v => v && String(v).length >= 10).map(v => String(v));
      } else {
        // Handle CSV/txt files
        const text = await file.text();
        numbers = text.split('\n')
          .map(line => line.trim())
          .filter(line => line.length > 0);
      }

      setMsisdns(numbers);
      setReelNumbers(numbers);
      toast.success(`Loaded ${numbers.length} numbers`);
    } catch (error) {
      toast.error('Error reading file');
    }
  };

  const handleClear = (): void => {
    setMsisdns([]);
    setReelNumbers([]);
    setWinners([]);
    setNumWinners(3);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    toast.success('Draw cleared');
  };

  const JackpotReel = ({ msisdn, index, isSpinning, finalValue }: JackpotProps):JSX.Element => {
    console.log(msisdn,finalValue)
    const [displayNumbers, setDisplayNumbers] = useState<DisplayNumber[]>(
      Array.from({ length: 10 }, (_, i) => ({
        value: generateFakeNumber(),
        id: `${i}-${Math.random()}`
      }))
    );

    useEffect(() => {
      if (isSpinning) {
        const interval = setInterval(() => {
          setDisplayNumbers(prev => {
            const newValue = reelNumbers.length > 0
              ? reelNumbers[Math.floor(Math.random() * reelNumbers.length)]
              : generateFakeNumber();

            const newNumbers = [...prev];
            newNumbers.unshift({
              value: newValue,
              id: `${Date.now()}-${Math.random()}`
            });
            newNumbers.pop();
            return newNumbers;
          });
        }, 50 + (index * 10));

        return ():void => clearInterval(interval);
      }
      return ():void => {};
    }, [isSpinning, index, reelNumbers]);

    useEffect(() => {
      if (!isSpinning && finalValue) {
        const newNumbers = Array.from({ length: 10 }, (_, i) => ({
          value: finalValue,
          id: `${i}-${finalValue}`
        }));
        setDisplayNumbers(newNumbers);
      }
    }, [isSpinning, finalValue]);

    return (
      <motion.div
        className="relative w-36 h-48 bg-black rounded-lg overflow-hidden border-4 border-gold shadow-lg mx-1"
        initial={false}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-yellow-500/10 to-transparent pointer-events-none" />
        <div className="relative h-full">
          <AnimatePresence>
            {displayNumbers.map((number, idx) => (
              <motion.div
                key={`${number}-${idx}`}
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
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 w-full h-1/3 bg-gradient-to-b from-black to-transparent" />
          <div className="absolute bottom-0 w-full h-1/3 bg-gradient-to-t from-black to-transparent" />
        </div>
      </motion.div>
    );
  };

  const triggerWinAnimation = ():void => {
    const end = Date.now() + 1000;

    const frame = ():void => {
      confetti({
        particleCount: 200,
        angle: 60,
        spread: 90,
        origin: { x: 0 },
        colors: COLORS,
        startVelocity: 45,
        gravity: 1.5
      });

      confetti({
        particleCount: 200,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: COLORS,
        startVelocity: 45,
        gravity: 1.5
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    frame();
  };

  const startSpin = async ():Promise<void> => {
    if (msisdns.length === 0) {
      toast.error('Please upload MSISDNs first');
      return;
    }

    if (msisdns.length < numWinners) {
      toast.error('Not enough participants for selected winners');
      return;
    }
    setIsSpinning(true);
    const selectedWinners: string[] = [];
    const availableMsisdns = [...msisdns];

    for (let i = 0; i < numWinners; i++) {
      const randomIndex = Math.floor(Math.random() * availableMsisdns.length);
      selectedWinners.push(availableMsisdns[randomIndex]);
      availableMsisdns.splice(randomIndex, 1);
    }

    setTimeout(() => {
      setIsSpinning(false);
      setWinners(selectedWinners);
      triggerWinAnimation();
    }, 3000);
  };

  return (
    <div className=" h-screen overflow-y-auto bg-gradient-to-br from-purple-900 to-black p-8 flex flex-row">
        <NavLink to="/app/dashboard" className={"text-yellow-400 flex flex-row gap-2 mt-4"}>
          <BiLogOutCircle size={24}/> <h1>Back</h1>
        </NavLink>
      <div className="max-w-4xl mx-auto">
        <div className="bg-black/50 p-8 rounded-xl backdrop-blur-sm shadow-2xl">
          <h1 className="text-4xl font-bold text-center text-white mb-2">Lucky Draw</h1>

          <div className="flex flex-col items-center mb-8">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".csv,.txt"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg mb-4"
            >
              Upload MSISDNs
            </button>
            {msisdns.length > 0 && (
              <p className="text-white">Loaded {msisdns.length} numbers</p>
            )}
          </div>

          <div className="flex justify-center mb-8">
            <input
              type="number"
              min="1"
              max="10"
              value={numWinners}
              onChange={(e) => setNumWinners(parseInt(e.target.value) || 1)}
              className="w-20 p-2 text-center rounded-lg mr-4"
            />
            <button
              onClick={startSpin}
              disabled={isSpinning}
              className="bg-yellow-500 hover:bg-yellow-600 text-black px-6 py-3 rounded-lg disabled:opacity-50"
            >
              {isSpinning ? 'Spinning...' : 'Spin!'}
            </button>
          </div>

          <div className="flex justify-center mb-8 space-x-2">
            {Array.from({ length: numWinners }).map((_, index) => (
              <JackpotReel
                key={index}
                msisdn={winners[index] || ''}
                index={index}
                isSpinning={isSpinning}
                finalValue={winners[index]}
              />
            ))}
          </div>

          {winners.length > 0 && (
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-4">Winners</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
                {winners.map((winner, index) => (
                  <div
                    key={index}
                    className="bg-white/10 p-4 rounded-lg text-white"
                  >
                    {winner}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-center gap-4">
          <button
              onClick={handleClear}
              className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-lg"
              disabled={isSpinning}
            >
              Clear Draw
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocalDraw;
