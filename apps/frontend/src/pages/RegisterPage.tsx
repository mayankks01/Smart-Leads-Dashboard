import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button, Field, Input, Select } from '../components/ui';

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [values, setValues] = useState({ name: '', email: '', password: '', role: 'sales' as 'admin' | 'sales' });
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const nextErrors: typeof errors = {};
    if (values.name.trim().length < 2) nextErrors.name = 'Enter a name';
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
      await register(values);
      navigate('/app/dashboard');
    } catch (error) {
      setErrors({ form: (error as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'Unable to create account' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand-500">Create account</p>
        <h2 className="mt-2 text-3xl font-black">Start managing leads</h2>
      </div>
      <form onSubmit={handleSubmit} className="grid gap-4">
        {errors.form ? <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-200">{errors.form}</div> : null}
        <Field label="Name" error={errors.name}><Input value={values.name} onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))} placeholder="Rahul Sharma" /></Field>
        <Field label="Email" error={errors.email}><Input value={values.email} onChange={(event) => setValues((current) => ({ ...current, email: event.target.value }))} placeholder="you@example.com" /></Field>
        <Field label="Password" error={errors.password}><Input type="password" value={values.password} onChange={(event) => setValues((current) => ({ ...current, password: event.target.value }))} placeholder="Minimum 8 characters" /></Field>
        <Field label="Role" hint="First user becomes admin automatically if the database is empty.">
          <Select value={values.role} onChange={(event) => setValues((current) => ({ ...current, role: event.target.value as 'admin' | 'sales' }))}>
            <option value="sales">Sales User</option>
            <option value="admin">Admin</option>
          </Select>
        </Field>
        <Button type="submit" disabled={loading} className="mt-2 w-full">{loading ? 'Creating...' : 'Register'}</Button>
      </form>
      <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
        Already have an account? <Link to="/login" className="font-semibold text-brand-500 hover:underline">Login</Link>
      </p>
    </div>
  );
};
