import { BrowserRouter, useLocation, useRoutes } from 'react-router-dom';
import { adminRoutes } from './routes/admin';
import { customerRoutes } from './routes/customer';
import { publicRoutes } from './routes/public';
import { riderRoutes } from './routes/rider';

const routes = [...customerRoutes, ...adminRoutes, ...riderRoutes, ...publicRoutes];

function AppRoutes() {
  const { pathname } = useLocation();
  const page = useRoutes(routes);
  const isStaffPage = /^\/(admin|rider)(\/|$)/i.test(pathname);

  return (
    <div className={`flex min-h-screen flex-col bg-white text-ink ${isStaffPage ? '' : 'holiday-site'}`}>
      {page}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
