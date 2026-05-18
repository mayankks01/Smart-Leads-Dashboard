import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button, Field, Input } from '../components/ui';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const nextErrors: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(values.email)) nextErrors.email = 'Enter a valid email';
    if (values.password.length < 8) nextErrors.password = 'Password must be at least 8 characters';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await login(values);
      navigate('/app/dashboard');
    } catch (error) {
      setErrors({ form: (error as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'Unable to sign in' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand-500">Welcome back</p>
        <h2 className="mt-2 text-3xl font-black">Sign in to continue</h2>
      </div>
      <form onSubmit={handleSubmit} className="grid gap-4">
        {errors.form ? <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-200">{errors.form}</div> : null}
        <Field label="Email" error={errors.email}>
          <Input value={values.email} onChange={(event) => setValues((current) => ({ ...current, email: event.target.value }))} placeholder="you@example.com" />
        </Field>
        <Field label="Password" error={errors.password}>
          <Input type="password" value={values.password} onChange={(event) => setValues((current) => ({ ...current, password: event.target.value }))} placeholder="••••••••" />
        </Field>
        <Button type="submit" disabled={loading} className="mt-2 w-full">{loading ? 'Signing in...' : 'Login'}</Button>
      </form>
      <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
        Don&apos;t have an account? <Link to="/register" className="font-semibold text-brand-500 hover:underline">Register</Link>
      </p>
    </div>
  );
};
