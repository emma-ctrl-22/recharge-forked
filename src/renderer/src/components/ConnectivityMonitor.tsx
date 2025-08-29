import { useEffect } from 'react';
import { toast } from 'react-hot-toast';

const ConnectivityMonitor = ():null => {
  useEffect(() => {
    // Subscribe to connectivity changes
    const unsubscribe = window.api.subscribeToConnectivity((data) => {
      const { status, message } = data;
      console.log(message,status,'network status')
      toast(message, {
        icon: status === 'online' ? '🌐' : '⚠️',
        style: {
          background: status === 'online' ? '#10B981' : '#EF4444',
          color: 'white',
        },
        duration: 100000,
        position: 'bottom-right'
      });
    });

    // Cleanup subscription on unmount
    return ():void => {
      unsubscribe();
    };
  }, []);

  return null; // This is a utility component that doesn't render anything
};

export default ConnectivityMonitor;
