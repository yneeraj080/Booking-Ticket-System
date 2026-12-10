import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router';
import { register } from '../api/auth.js';
import { Alert } from '../components/ui/Alert.jsx';
import { Button } from '../components/ui/Button.jsx';
import { TextField } from '../components/ui/Field.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { fieldErrors } from '../utils/errors.js';
import { AuthLayout } from './AuthLayout.jsx';

/** Field errors from a 400, plus "email already registered" (409) shown under the email field. */
function registrationErrors(error) {
  const errors = fieldErrors(error);
  if (error?.status === 409) errors.email = error.message;
  return errors;
}

export default function RegisterPage() {
  const { signIn } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const mutation = useMutation({ mutationFn: register, onSuccess: signIn });

  const errors = registrationErrors(mutation.error);
  const hasFieldErrors = Object.keys(errors).length > 0;
  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    mutation.mutate(form);
  };

  return (
    <AuthLayout title="Create your account" subtitle="Join StagePass to book tickets in seconds.">
      {mutation.error && !hasFieldErrors && <Alert>{mutation.error.message}</Alert>}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <TextField
          label="Full name"
          autoComplete="name"
          value={form.name}
          onChange={update('name')}
          error={errors.name}
        />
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
          autoComplete="new-password"
          hint="At least 8 characters"
          value={form.password}
          onChange={update('password')}
          error={errors.password}
        />
        <Button type="submit" loading={mutation.isPending} className="mt-2 w-full">
          Create account
        </Button>
      </form>

      <p className="text-center text-body-md text-on-surface-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
