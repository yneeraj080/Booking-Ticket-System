import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { register } from '../api/auth.js';
import { Alert } from '../components/ui/Alert.jsx';
import { Button } from '../components/ui/Button.jsx';
import { TextField } from '../components/ui/Field.jsx';
import { PasswordChecklist } from '../components/ui/PasswordChecklist.jsx';
import { fieldErrors } from '../utils/errors.js';
import { isStrongPassword, WEAK_PASSWORD_MESSAGE } from '../utils/password.js';
import { AuthLayout } from './AuthLayout.jsx';

function registrationErrors(error) {
  const errors = fieldErrors(error);
  if (error?.status === 409) errors.email = error.message;
  return errors;
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [submitted, setSubmitted] = useState(false);
  const mutation = useMutation({
    mutationFn: register,
    onSuccess: ({ user }) => navigate('/login', { replace: true, state: { registeredEmail: user.email } }),
  });

  const errors = registrationErrors(mutation.error);
  if (submitted && !isStrongPassword(form.password)) errors.password = WEAK_PASSWORD_MESSAGE;
  const hasFieldErrors = Object.keys(errors).length > 0;
  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
    if (!isStrongPassword(form.password)) return;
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
        <div className="flex flex-col gap-2">
          <TextField
            label="Password"
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={update('password')}
            error={errors.password}
          />
          <PasswordChecklist password={form.password} />
        </div>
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
