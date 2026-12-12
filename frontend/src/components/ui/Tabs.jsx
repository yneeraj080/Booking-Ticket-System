import { useRef } from 'react';

const NEXT_INDEX = {
  ArrowRight: (index, count) => (index + 1) % count,
  ArrowLeft: (index, count) => (index - 1 + count) % count,
  Home: () => 0,
  End: (index, count) => count - 1,
};

export const tabButtonId = (panelId, tabId) => `${panelId}-tab-${tabId}`;

export function Tabs({ label, tabs, selected, onSelect, panelId }) {
  const buttons = useRef({});

  const handleKeyDown = (event) => {
    const move = NEXT_INDEX[event.key];
    if (!move) return;
    event.preventDefault();
    const index = tabs.findIndex((tab) => tab.id === selected);
    const next = tabs[move(index, tabs.length)];
    onSelect(next.id);
    buttons.current[next.id]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={handleKeyDown}
      className="flex w-full gap-1 overflow-x-auto rounded-xl border border-outline-variant bg-surface p-1 shadow-card sm:w-fit"
    >
      {tabs.map(({ id, label: tabLabel, icon: Icon, count }) => {
        const isSelected = id === selected;
        return (
          <button
            key={id}
            ref={(element) => {
              buttons.current[id] = element;
            }}
            type="button"
            role="tab"
            id={tabButtonId(panelId, id)}
            aria-selected={isSelected}
            aria-controls={panelId}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => onSelect(id)}
            className={`inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-label-lg font-semibold transition-colors duration-150 sm:flex-none ${
              isSelected
                ? 'bg-primary-container text-on-primary-container'
                : 'text-on-surface-muted hover:bg-surface-container hover:text-on-surface'
            }`}
          >
            {Icon && <Icon className="size-4" aria-hidden="true" />}
            {tabLabel}
            <span
              className={`min-w-6 rounded-full px-1.5 text-label-md tabular-nums ${
                isSelected ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-on-surface-muted'
              }`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
