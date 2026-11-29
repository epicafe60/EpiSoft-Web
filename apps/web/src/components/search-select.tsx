import { useId, useState, type InputHTMLAttributes, type KeyboardEvent } from 'react';
import { filterChoices } from '@episoft/shared';
import { cn } from '@/lib/utils';
import { Input } from './ui/form';

export interface SearchChoice {
  value: string;
  name: string;
  group: string;
}

const labelOf = (c: SearchChoice) => `${c.group} › ${c.name}`;

/**
 * A long list searched by typing the first letters (ARIA combobox). Emptying the field clears the
 * choice; leaving it with an unfinished search keeps the previous one.
 */
export function SearchSelect({
  choices,
  value,
  onChange,
  ...input
}: {
  choices: SearchChoice[];
  value: string;
  onChange: (value: string) => void;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>) {
  const listId = useId();
  /** What is being typed; null while the field shows the choice made. */
  const [typed, setTyped] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const selected = choices.find((c) => c.value === value);
  const found = typed === null ? [] : filterChoices(choices, typed);
  const open = typed !== null && !input.disabled;
  const show = (text: string) => {
    setTyped(text);
    setActive(0);
  };
  const close = () => setTyped(null);
  const pick = (c: SearchChoice) => {
    onChange(c.value);
    close();
  };
  const move = (to: number) => {
    const i = Math.max(0, Math.min(found.length - 1, to));
    setActive(i);
    document.getElementById(`${listId}-${i}`)?.scrollIntoView({ block: 'nearest' });
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') return close();
    if (!open) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        show('');
      }
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      move(active + (e.key === 'ArrowDown' ? 1 : -1));
    } else if (e.key === 'Enter') {
      // Chooses in the list: the sheet is not saved by this key.
      e.preventDefault();
      if (found[active]) pick(found[active]);
    }
  };
  return (
    <div className="relative">
      <Input
        {...input}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && found[active] ? `${listId}-${active}` : undefined}
        autoComplete="off"
        placeholder="Tapez les premières lettres…"
        value={typed ?? (selected ? labelOf(selected) : '')}
        onClick={() => {
          if (typed === null) show('');
        }}
        // The whole label is selected: typing replaces it.
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          show(e.target.value);
          if (!e.target.value) onChange('');
        }}
        onKeyDown={onKey}
        onBlur={close}
      />
      {open ? (
        <ul
          id={listId}
          role="listbox"
          aria-label="Propositions"
          className="absolute z-20 mt-1 max-h-72 w-full min-w-64 overflow-y-auto rounded-md border bg-card p-1 shadow-lg"
        >
          {found.map((c, i) => (
            <li
              key={c.value}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={c.value === value}
              // Chosen before the field loses the focus and closes the list.
              onMouseDown={(e) => {
                e.preventDefault();
                pick(c);
              }}
              className={cn(
                'flex min-h-10 cursor-pointer items-center rounded px-2 text-sm hover:bg-accent',
                i === active && 'bg-accent',
              )}
            >
              {labelOf(c)}
            </li>
          ))}
          {found.length === 0 ? (
            <li className="px-2 py-2 text-sm text-muted-foreground">Aucune proposition.</li>
          ) : null}
        </ul>
      ) : null}
    </div>
  );
}
