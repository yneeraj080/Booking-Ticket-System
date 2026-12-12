const SIZES = {
  sm: 'size-8 text-label-md',
  lg: 'size-28 text-headline-lg',
};

function initials(name = '') {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return words
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}

export function Avatar({ user, size = 'sm', alt = '' }) {
  const sizeClass = SIZES[size];

  if (user.avatarUrl) {
    return <img src={user.avatarUrl} alt={alt} className={`${sizeClass} shrink-0 rounded-full object-cover`} />;
  }

  return (
    <span
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      className={`${sizeClass} grid shrink-0 place-items-center rounded-full bg-primary-container font-bold text-on-primary-container`}
    >
      {initials(user.name)}
    </span>
  );
}
