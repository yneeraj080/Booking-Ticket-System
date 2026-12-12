import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { login } from '../api/auth.js';
import { Alert } from '../components/ui/Alert.jsx';
import { Button } from '../components/ui/Button.jsx';
import { TextField } from '../components/ui/Field.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { fieldErrors } from '../utils/errors.js';
import { AuthLayout } from './AuthLayout.jsx';

export default function LoginPage() {
  const { signIn, sessionExpired } = useAuth();
  const registeredEmail = useLocation().state?.registeredEmail;
  const [form, setForm] = useState({ email: registeredEmail ?? '', password: '' });
  const mutation = useMutation({ mutationFn: login, onSuccess: signIn });

  const errors = fieldErrors(mutation.error);
  const hasFieldErrors = Object.keys(errors).length > 0;
  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    mutation.mutate(form);
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to manage your bookings and reserve seats.">
      {registeredEmail && !mutation.error && (
        <Alert tone="success">Your account has been created. Log in to continue.</Alert>
      )}
      {sessionExpired && !registeredEmail && !mutation.error && (
        <Alert tone="info">Your session has expired. Please log in again.</Alert>
      )}
      {mutation.error && !hasFieldErrors && <Alert>{mutation.error.message}</Alert>}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={update('email')}
          error={errors.email}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={update('password')}
          error={errors.password}
        />
        <Button type="submit" loading={mutation.isPending} className="mt-2 w-full">
          Log in
        </Button>
      </form>

      <p className="text-center text-body-md text-on-surface-muted">
        New here?{' '}
        <Link to="/register" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
