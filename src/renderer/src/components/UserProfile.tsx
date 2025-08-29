import User from '../assets/User.svg';
import { RiMenu5Line } from "react-icons/ri";
import { FC } from 'react';
import useUserStore from '../stores/useUserStore'; // Adjust the import path

const UserProfile: FC<{ toggleSidebar: () => void }> = ({ toggleSidebar }) => {
  // Fetch user data from the user store
  const { user } = useUserStore();

  // If the user is not authenticated, you might want to handle that case
  if (!user) {
    return null; // Or some placeholder UI
  }

  return (
    <div className="flex items-center space-x-2 rounded-md p-3 bg-gray-200 mx-2 my-4">
      <div className="w-12 h-12 bg-yellow-400 rounded-full">
        <img
          className="w-full h-full"
          src={User} // Replace with the path to your profile image
          alt="User Profile"
        />
      </div>
      <div className="flex-1 mr-2">
        <h3 className="text-md font-semibold text-gray-800">{user.username}</h3>
        <p className="text-sm text-gray-500">{user.role.charAt(0).toUpperCase() + user.role.slice(1)}</p>
      </div>
      <RiMenu5Line onClick={toggleSidebar} className="cursor-pointer" color="#5B6B79" />
    </div>
  );
};

export default UserProfile;
