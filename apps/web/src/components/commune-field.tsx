import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Commune } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/form';
import { Select } from '@/components/ui/inputs';

const NEW_TOWN = '__new__';

/**
 * The town of an address (member or supplier): the towns known for the postcode, and « Autre
 * commune… » to add the one that is missing. To place inside a two-column grid next to the postcode.
 */
export function CommuneField({
  postcode,
  value,
  onChange,
  error,
}: {
  postcode: string;
  value: string | null;
  onChange: (communeId: string | null) => void;
  error?: string | undefined;
}) {
  const queryClient = useQueryClient();
  const communes = useQuery({
    queryKey: ['communes'],
    queryFn: () => api.get<Commune[]>('/communes'),
    staleTime: Infinity,
  });
  const [newTown, setNewTown] = useState<string | null>(null);
  const complete = /^\d{5}$/.test(postcode);
  const choices = useMemo(
    () =>
      (communes.data ?? []).filter((c) => !complete || c.postcode === postcode || c.id === value),
    [communes.data, complete, postcode, value],
  );
  const unknown = complete && communes.data && !communes.data.some((c) => c.postcode === postcode);
  const add = useMutation({
    mutationFn: () => api.post<Commune>('/communes', { postcode, name: newTown ?? '' }),
    onSuccess: async (c) => {
      await queryClient.invalidateQueries({ queryKey: ['communes'] });
      setNewTown(null);
      onChange(c.id);
    },
  });

  return (
    <>
      <Field
        label="Commune"
        error={error}
        {...(unknown && newTown === null
          ? { hint: 'Aucune commune connue pour ce code postal : choisissez « Autre commune… ».' }
          : {})}
      >
        {(p) => (
          <Select
            {...p}
            value={newTown !== null ? NEW_TOWN : (value ?? '')}
            onChange={(e) => {
              const isNew = e.target.value === NEW_TOWN;
              setNewTown(isNew ? '' : null);
              onChange(isNew ? null : e.target.value || null);
            }}
          >
            <option value="">—</option>
            {choices.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.postcode})
              </option>
            ))}
            <option value={NEW_TOWN}>Autre commune…</option>
          </Select>
        )}
      </Field>
      {newTown !== null ? (
        <div className="grid gap-2 sm:col-span-2">
          <Field label="Nom de la nouvelle commune" error={add.error?.message}>
            {(p) => (
              <Input
                {...p}
                value={newTown}
                onChange={(e) => setNewTown(e.target.value)}
                onKeyDown={(e) => {
                  // Enter adds the town: it must not save the whole sheet without it.
                  if (e.key !== 'Enter') return;
                  e.preventDefault();
                  if (newTown.trim() && !add.isPending) add.mutate();
                }}
              />
            )}
          </Field>
          <p className="text-xs text-muted-foreground">
            Saisissez d’abord le code postal ci-dessus : la commune est ajoutée à la liste avec ce
            code.
          </p>
          <div>
            <Button
              type="button"
              variant="outline"
              disabled={add.isPending || !newTown.trim()}
              onClick={() => add.mutate()}
            >
              Ajouter la commune
            </Button>
          </div>
        </div>
      ) : null}
    </>
  );
}
