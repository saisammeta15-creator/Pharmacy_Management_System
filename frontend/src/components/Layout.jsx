import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const Layout = () => {
  return (
    <div className="flex h-screen overflow-hidden bg-white text-black">
      <Sidebar />
      <div className="flex-1 flex flex-col relative z-0">
        <Topbar />
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-6 relative z-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
