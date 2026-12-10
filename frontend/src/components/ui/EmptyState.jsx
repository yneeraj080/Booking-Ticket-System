/** Friendly placeholder shown when a list has nothing in it. */
export function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-outline bg-surface px-6 py-16 text-center">
      <span className="inline-flex size-16 items-center justify-center rounded-full bg-primary-container text-primary">
        <Icon className="size-8" aria-hidden="true" />
      </span>
      <div className="flex max-w-md flex-col gap-1">
        <h2 className="text-title-lg font-semibold">{title}</h2>
        {children && <p className="text-body-md text-on-surface-muted">{children}</p>}
      </div>
      {action}
    </div>
  );
}
