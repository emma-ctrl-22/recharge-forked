import SideNav from './SideNav';
import { Outlet } from 'react-router-dom';

const DefaultLayout: React.FC = () => {
  return (
    <div className="flex w-full h-full">
      <SideNav />
      <div className="flex-1 ml-60 pt-8 h-[calc(100vh-8px)] overflow-auto bg-gray-50">
        <Outlet />
      </div>
    </div>
  );
};

export default DefaultLayout;
