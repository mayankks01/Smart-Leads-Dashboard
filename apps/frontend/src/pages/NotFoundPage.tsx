import { Link } from 'react-router-dom';
import { Button, Card } from '../components/ui';

export const NotFoundPage = () => {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="max-w-lg text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">404</p>
        <h1 className="mt-3 text-3xl font-black">Page not found</h1>
        <p className="mt-3 text-slate-500 dark:text-slate-400">The page you are looking for does not exist or was moved.</p>
        <Link to="/app/dashboard" className="mt-6 inline-flex rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-glow transition hover:bg-brand-600">
          Return to dashboard
        </Link>
      </Card>
    </div>
  );
};
