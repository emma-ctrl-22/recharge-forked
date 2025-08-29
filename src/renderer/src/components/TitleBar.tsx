import { useState, useEffect } from 'react'
import { FaWindowMinimize, FaWindowMaximize, FaTimes } from 'react-icons/fa'
import { Wifi, WifiOff } from 'lucide-react'

const TitleBar = ():JSX.Element => {
  const [isOnline, setIsOnline] = useState<boolean>(false); // Start with offline assumption
  const [isChecking, setIsChecking] = useState<boolean>(true); // Add checking state

    useEffect(() => {
      let mounted = true;

      // Function to update connection status
      const updateConnectionStatus = (status: string):void => {
        if (!mounted) return;
        setIsOnline(status === 'online');
        setIsChecking(false);
      };

      // Request initial status
      window.api.getInitialConnectivityStatus?.()?.then((status) => {
        if (mounted) {
          updateConnectionStatus(status);
        }
      });

      // Subscribe to connectivity changes
      const unsubscribe = window.api.subscribeToConnectivity((data) => {
        const { status, message } = data;
        console.log(message, status, 'network status')
        updateConnectionStatus(status);
      });

      // Set a shorter timeout for initial check
      const checkingTimeout = setTimeout(() => {
        if (mounted) {
          setIsChecking(false);
        }
      }, 1500); // 1.5 second timeout

      return ():void => {
        mounted = false;
        unsubscribe();
        clearTimeout(checkingTimeout);
      };
    }, []);

  const handleMinimize = ():void => {
    window.api.minimizeWindow();
  }

  const handleMaximize = ():void => {
    window.api.maximizeWindow();
  }

  const handleClose = ():void => {
    window.api.closeWindow();
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-[#F9D100] h-8 flex items-center justify-between px-2 shadow-md">
      <span className="select-none font-bold">Recharge & Bumpay 2.0</span>

      {/* Network Status Indicator */}
      <div className="flex items-center space-x-2">
        {isChecking ? (
          <div className="flex items-center space-x-1 bg-gray-100 px-2 py-0.5 rounded-full animate-pulse">
            <span className="text-xs text-gray-600">Checking...</span>
          </div>
        ) : isOnline ? (
          <div className="flex items-center space-x-1 bg-green-100 px-2 py-0.5 rounded-full">
            <Wifi size={14} className="text-green-600" />
            <span className="text-xs text-green-600">Online</span>
          </div>
        ) : (
          <div className="flex items-center space-x-1 bg-red-100 px-2 py-0.5 rounded-full">
            <WifiOff size={14} className="text-red-600" />
            <span className="text-xs text-red-600">Offline</span>
          </div>
        )}
      </div>

      <div className="flex space-x-1">
        <button
          id="minimize"
          className="hover:bg-white border-none py-1 px-2 text-sm cursor-pointer select-none focus:outline-none"
          onClick={handleMinimize}
        >
          <FaWindowMinimize className="mb-2" />
        </button>
        <button
          id="maximize"
          className="hover:bg-white border-none py-1 px-2 text-sm cursor-pointer select-none focus:outline-none"
          onClick={handleMaximize}
        >
          <FaWindowMaximize />
        </button>
        <button
          id="close"
          className="hover:bg-white border-none py-1 px-2 text-sm cursor-pointer select-none focus:outline-none"
          onClick={handleClose}
        >
          <FaTimes />
        </button>
      </div>
    </div>
  )
}

export default TitleBar
