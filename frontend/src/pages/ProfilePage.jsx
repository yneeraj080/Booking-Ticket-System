import { useMutation } from '@tanstack/react-query';
import { Camera, KeyRound, Trash2, UserRound, ZoomIn } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { changePassword, updateProfile } from '../api/users.js';
import { PageHeader } from '../components/Layout.jsx';
import { Alert } from '../components/ui/Alert.jsx';
import { Avatar } from '../components/ui/Avatar.jsx';
import { Button } from '../components/ui/Button.jsx';
import { TextField } from '../components/ui/Field.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { PasswordChecklist } from '../components/ui/PasswordChecklist.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { fieldErrors } from '../utils/errors.js';
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, toAvatarDataUrl } from '../utils/image.js';
import { isStrongPassword, WEAK_PASSWORD_MESSAGE } from '../utils/password.js';

const cardClass = 'flex flex-col gap-5 rounded-2xl border border-outline-variant bg-surface p-6 shadow-card';

function Card({ title, description, icon: Icon, children }) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={cardClass}>
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-container text-primary">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-0.5">
          <h2 id={headingId} className="text-title-lg font-bold">
            {title}
          </h2>
          <p className="text-body-md text-on-surface-muted">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function profileErrors(error) {
  const errors = fieldErrors(error);
  if (error?.status === 409) errors.email = error.message;
  return errors;
}

function PhotoCard({ user }) {
  const { updateUser } = useAuth();
  const showToast = useToast();
  const fileInput = useRef(null);
  const [fileError, setFileError] = useState(null);
  const [viewing, setViewing] = useState(false);
  const mutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: (updated, { avatarUrl }) => {
      updateUser(updated);
      showToast(avatarUrl ? 'Profile photo updated' : 'Profile photo removed');
    },
  });

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setFileError(null);
    mutation.reset();
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return setFileError('Choose a PNG, JPEG, WebP or GIF image.');
    if (file.size > MAX_IMAGE_BYTES) return setFileError('Choose an image smaller than 5 MB.');

    try {
      mutation.mutate({ avatarUrl: await toAvatarDataUrl(file) });
    } catch (error) {
      setFileError(error.message);
    }
  };

  const error = fileError ?? fieldErrors(mutation.error).avatarUrl ?? mutation.error?.message;
  const removing = mutation.isPending && mutation.variables?.avatarUrl === null;

  return (
    <section aria-label="Profile photo" className={`${cardClass} items-center text-center`}>
      {user.avatarUrl ? (
        <button
          type="button"
          onClick={() => setViewing(true)}
          aria-label="View profile photo"
          className="group relative cursor-zoom-in rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          <Avatar user={user} size="lg" alt="Profile photo" />
          <span
            aria-hidden="true"
            className="absolute inset-0 grid place-items-center rounded-full bg-scrim/45 text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
          >
            <ZoomIn className="size-7" />
          </span>
        </button>
      ) : (
        <Avatar user={user} size="lg" alt="Profile photo" />
      )}
      <div className="flex flex-col items-center gap-1">
        <p className="text-title-lg font-bold">{user.name}</p>
        <p className="text-body-md text-on-surface-muted">{user.email}</p>
        <span className="mt-1 rounded-full bg-primary-container px-2.5 py-0.5 text-label-md font-semibold text-on-primary-container">
          {user.role}
        </span>
      </div>

      <input
        ref={fileInput}
        type="file"
        accept={ALLOWED_IMAGE_TYPES.join(',')}
        aria-label="Choose a profile photo"
        tabIndex={-1}
        className="sr-only"
        onChange={handleFile}
      />
      <div className="flex w-full flex-col gap-2">
        <Button
          variant="secondary"
          className="w-full"
          loading={mutation.isPending && !removing}
          disabled={mutation.isPending}
          onClick={() => fileInput.current.click()}
        >
          <Camera className="size-4" aria-hidden="true" />
          {user.avatarUrl ? 'Change photo' : 'Upload photo'}
        </Button>
        {user.avatarUrl && (
          <Button
            variant="ghost"
            className="w-full text-error hover:bg-error-container"
            loading={removing}
            disabled={mutation.isPending}
            onClick={() => mutation.mutate({ avatarUrl: null })}
          >
            <Trash2 className="size-4" aria-hidden="true" />
            Remove photo
          </Button>
        )}
      </div>
      <p className="text-label-md text-on-surface-muted">PNG, JPEG, WebP or GIF, up to 5 MB.</p>
      {error && <Alert className="w-full text-left">{error}</Alert>}

      {viewing && (
        <Modal title="Profile photo" description={user.name} onClose={() => setViewing(false)}>
          <img
            src={user.avatarUrl}
            alt={`Profile photo of ${user.name}`}
            className="aspect-square w-full rounded-xl bg-surface-container object-cover"
          />
        </Modal>
      )}
    </section>
  );
}

function DetailsCard({ user }) {
  const { updateUser } = useAuth();
  const showToast = useToast();
  const [form, setForm] = useState({ name: user.name, email: user.email, phone: user.phone ?? '' });
  const mutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: (updated) => {
      updateUser(updated);
      setForm({ name: updated.name, email: updated.email, phone: updated.phone ?? '' });
      showToast('Profile updated');
    },
  });

  const errors = profileErrors(mutation.error);
  const hasFieldErrors = Object.keys(errors).length > 0;
  const unchanged = form.name === user.name && form.email === user.email && form.phone === (user.phone ?? '');
  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    mutation.mutate(form);
  };

  return (
    <Card title="Personal details" description="Your name, email and phone number." icon={UserRound}>
      {mutation.error && !hasFieldErrors && <Alert>{mutation.error.message}</Alert>}
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Full name" autoComplete="name" value={form.name} onChange={update('name')} error={errors.name} />
          <TextField
            label="Phone (optional)"
            type="tel"
            autoComplete="tel"
            placeholder="+91 98765 43210"
            value={form.phone}
            onChange={update('phone')}
            error={errors.phone}
          />
        </div>
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          hint="You log in with this address."
          value={form.email}
          onChange={update('email')}
          error={errors.email}
        />
        <div className="flex justify-end">
          <Button type="submit" loading={mutation.isPending} disabled={unchanged}>
            Save changes
          </Button>
        </div>
      </form>
    </Card>
  );
}

const EMPTY_PASSWORDS = { currentPassword: '', newPassword: '', confirmPassword: '' };

function validatePasswords({ currentPassword, newPassword, confirmPassword }) {
  const errors = {};
  if (!currentPassword) errors.currentPassword = 'Enter your current password';
  if (!isStrongPassword(newPassword)) errors.newPassword = WEAK_PASSWORD_MESSAGE;
  if (confirmPassword !== newPassword) errors.confirmPassword = 'Passwords do not match';
  return errors;
}

function PasswordCard() {
  const showToast = useToast();
  const [form, setForm] = useState(EMPTY_PASSWORDS);
  const [submitted, setSubmitted] = useState(false);
  const mutation = useMutation({
    mutationFn: changePassword,
    onSuccess: () => {
      setForm(EMPTY_PASSWORDS);
      setSubmitted(false);
      showToast('Password changed');
    },
  });

  const errors = { ...fieldErrors(mutation.error), ...(submitted ? validatePasswords(form) : {}) };
  const hasFieldErrors = Object.keys(errors).length > 0;
  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
    mutation.reset();
    if (Object.keys(validatePasswords(form)).length > 0) return;
    mutation.mutate({ currentPassword: form.currentPassword, newPassword: form.newPassword });
  };

  return (
    <Card title="Change password" description="Choose a strong password you don't use anywhere else." icon={KeyRound}>
      {mutation.error && !hasFieldErrors && <Alert>{mutation.error.message}</Alert>}
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <TextField
          label="Current password"
          type="password"
          autoComplete="current-password"
          value={form.currentPassword}
          onChange={update('currentPassword')}
          error={errors.currentPassword}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="New password"
            type="password"
            autoComplete="new-password"
            value={form.newPassword}
            onChange={update('newPassword')}
            error={errors.newPassword}
          />
          <TextField
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={update('confirmPassword')}
            error={errors.confirmPassword}
          />
        </div>
        <PasswordChecklist password={form.newPassword} />
        <div className="flex justify-end">
          <Button type="submit" loading={mutation.isPending}>
            Update password
          </Button>
        </div>
      </form>
    </Card>
  );
}

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <>
      <PageHeader title="My profile" subtitle="Manage your photo, personal details and password." />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr] lg:items-start">
        <PhotoCard user={user} />
        <div className="flex flex-col gap-6">
          <DetailsCard user={user} />
          <PasswordCard />
        </div>
      </div>
    </>
  );
}
