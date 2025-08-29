// import { Wheel } from 'react-custom-roulette';
// import { useState } from 'react';
// import { NavLink } from 'react-router-dom';
// import roullette from '../assets/roulette2.png';
// import jackpotImage from '../assets/jackpot.png';
// import { IoArrowBackCircleOutline } from "react-icons/io5";
// const Test = (): JSX.Element => {
//   const [mustSpin, setMustSpin] = useState(false);
//   const [prizeNumber, setPrizeNumber] = useState(0);
//   const [winningNumber, setWinningNumber] = useState<string | null>(null);
//
//   const data = Array.from({ length: 10 }, (_, i) => ({
//     option: `23188${Math.floor(Math.random() * 10000000).toString().padStart(7, '0')}`,
//     style: {
//       backgroundColor: i % 2 === 0 ? '#a3181a' : '#000000',
//       textColor: 'white',
//       fontSize: 12
//     }
//   }));
//
//   const handleSpinClick = () => {
//     const newPrizeNumber = Math.floor(Math.random() * data.length);
//     setPrizeNumber(newPrizeNumber);
//     setMustSpin(true);
//     setWinningNumber(data[newPrizeNumber].option);
//   };
//
//   return (
//     <div className="min-h-screen bg-[#13703b]">
//       {/* Header */}
//       <div className="flex justify-between items-center p-4 mt-8">
//         <NavLink to="/app/dashboard" className="text-black text-lg hover:text-gray-300 flex flex-row gap-2 justify-center items-center">
//           <IoArrowBackCircleOutline /> Back Home
//         </NavLink>
//         <div className="flex items-center gap-2">
//           <img src={jackpotImage} alt="Jackpot" className="h-8" />
//         </div>
//       </div>
//
//       {/* Main Content */}
//       <div className="flex justify-between px-8">
//         {/* Roulette Section */}
//         <div className="relative w-[500px]">
//           <img src={roullette} alt="Roulette Table" className="w-full" />
//           <div className="absolute top-1/2 left-[16.6vw] transform -translate-x-1/2 -translate-y-1/2 w-[400px]">
//             <Wheel
//               mustStartSpinning={mustSpin}
//               prizeNumber={prizeNumber}
//               data={data}
//               outerBorderColor="#c4b67d"
//               outerBorderWidth={5}
//               innerBorderColor="#c4b67d"
//               innerBorderWidth={5}
//               innerRadius={40}
//               radiusLineColor="#c4b47a"
//               radiusLineWidth={5}
//               textDistance={70}
//               onStopSpinning={() => {
//                 setMustSpin(false);
//               }}
//             />
//           </div>
//         </div>
//         <button
//           className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black text-white px-8 py-3 rounded-lg font-bold"
//           onClick={handleSpinClick}
//         >
//           SPIN
//         </button>
//         {/*/!* Winners Board *!/*/}
//         {/*<div className="w-1/3 bg-black/30 p-4 rounded-lg">*/}
//         {/*  <div className="bg-white p-4 rounded mb-4">*/}
//         {/*    <h2 className="text-2xl font-bold text-center mb-2">Winning Number</h2>*/}
//         {/*    <div className="text-xl text-center">*/}
//         {/*      {winningNumber || '-------------'}*/}
//         {/*    </div>*/}
//         {/*  </div>*/}
//         {/*  <div className={`h-2 w-full rounded transition-all duration-500 ${*/}
//         {/*    winningNumber ? 'bg-red-600' : 'bg-gray-600'*/}
//         {/*  }`} />*/}
//         {/*</div>*/}
//       </div>
//     </div>
//   );
// };
//
// export default Test;
