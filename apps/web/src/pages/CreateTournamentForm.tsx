import { PRESETS } from '@zole/scoring';
import { useId, useState } from 'react';
import { FormField } from '../components/FormField';
import { homeAccentBar, homeBlockShell } from '../components/homeBlock';
import { IconIzveidot } from '../components/NavIcons';
import { Button, Input, Textarea } from '../components/Ui';
import type { CreateTournamentBody } from '../lib/api';

const MG = PRESETS.MG;

function CheckboxField({
  label,
  checked,
  onChange,
  children,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  children?: React.ReactNode;
}) {
  const id = useId();
  return (
    <div className="mb-3">
      <label htmlFor={id} className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-(--color-fg)">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="h-5 w-5 shrink-0 cursor-pointer rounded border-[#21424a] bg-[#0b1f25] accent-[#5bb690]"
        />
        {label}
      </label>
      {checked && children ? <div className="mt-2 pl-7">{children}</div> : null}
    </div>
  );
}

function RulesMgAccordion() {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-2 overflow-hidden rounded-xl border border-[#21424a]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full cursor-pointer items-center justify-between px-3 py-2.5 text-left text-sm font-medium text-(--color-fg)"
      >
        Punktu noteikumi — MG
        <span className="text-(--color-muted)" aria-hidden>
          {open ? '▾' : '▸'}
        </span>
      </button>
      {open ? (
        <div className="border-t border-[#21424a]/80 px-3 py-2 text-xs leading-relaxed text-(--color-muted)">
          <p className="mb-2">Spēles: {Object.keys(MG.games).join(', ')}.</p>
          <ul className="space-y-2">
            {Object.entries(MG.games).map(([game, outcomes]) => (
              <li key={game}>
                <span className="font-medium text-(--color-fg)">{game}</span>
                <ul className="mt-0.5 list-inside list-disc">
                  {outcomes.map(([label, pts]) => (
                    <li key={label}>
                      {label} ({pts > 0 ? '+' : ''}
                      {pts})
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export function CreateTournamentForm({
  onSubmit,
  pending,
  error,
}: {
  onSubmit: (b: CreateTournamentBody) => void;
  pending: boolean;
  error: Error | null;
}) {
  const [name, setName] = useState('');
  const [players, setPlayers] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [hostCode, setHostCode] = useState('');
  const [placement, setPlacement] = useState<[number, number, number, number]>([6, 4, 2, 0]);
  const [handsLimitEnabled, setHandsLimitEnabled] = useState(true);
  const [handsPerTable, setHandsPerTable] = useState(24);
  const [timeLimitEnabled, setTimeLimitEnabled] = useState(false);
  const [timeMinutes, setTimeMinutes] = useState(90);
  const [unlimitedRounds, setUnlimitedRounds] = useState(false);
  const [maxRounds, setMaxRounds] = useState(7);
  const [validationError, setValidationError] = useState<string | null>(null);

  const submit = () => {
    setValidationError(null);
    const list = [...new Set(players.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean))];
    if (list.length < 3) {
      setValidationError('Vajag vismaz 3 spēlētājus.');
      return;
    }
    if (joinCode.trim().length < 3 || hostCode.trim().length < 3) {
      setValidationError('Parolei jābūt vismaz 3 simboliem.');
      return;
    }
    if (joinCode.trim() === hostCode.trim()) {
      setValidationError('Rīkotāja parolei jābūt atšķirīgai no spēlētāju paroles.');
      return;
    }
    if (timeLimitEnabled && timeMinutes < 1) {
      setValidationError('Norādi laiku minūtēs.');
      return;
    }

    onSubmit({
      name: name.trim() || 'Zoles turnīrs',
      players: list,
      joinCode: joinCode.trim(),
      hostCode: hostCode.trim(),
      placementPoints: placement,
      roundEnd: {
        handsLimitEnabled,
        handsPerTable: handsLimitEnabled ? handsPerTable : 24,
        timeLimitEnabled,
        timeMinutes: timeLimitEnabled ? timeMinutes : undefined,
      },
      maxRounds: unlimitedRounds ? null : maxRounds,
      rulesPreset: 'MG',
    });
  };

  return (
    <div className={`flex items-stretch ${homeBlockShell}`}>
      <div className={`w-1 shrink-0 ${homeAccentBar.gold}`} aria-hidden />
      <div className="min-w-0 flex-1 p-5 md:p-6">
        <FormField label="Nosaukums">
          <Input
            className="!mb-0"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Zoles turnīrs"
            autoComplete="off"
          />
        </FormField>

        <FormField label="Parole" hint="Spēlētājiem, lai pievienotos turnīram.">
          <Input
            className="!mb-0"
            type="password"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
            placeholder="Vismaz 3 simboli"
            autoComplete="new-password"
          />
        </FormField>

        <FormField label="Rīkotāja parole" hint="Atšķirīga no pirmās — tikai rīkotājam.">
          <Input
            className="!mb-0"
            type="password"
            value={hostCode}
            onChange={(e) => setHostCode(e.target.value)}
            placeholder="Vismaz 3 simboli, atšķirīga no pirmās"
            autoComplete="new-password"
          />
        </FormField>

        <FormField label="Spēlētāji" hint="Katrs savā rindā vai ar komatu.">
          <Textarea
            className="!mb-0 min-h-32 font-mono text-sm"
            placeholder={'Anna\nJānis\nMāra\n…'}
            value={players}
            onChange={(e) => setPlayers(e.target.value)}
          />
        </FormField>

        <div className="my-6 border-t border-[#21424a]/80" aria-hidden />

        <p className="mb-3 text-xs font-medium tracking-wide text-(--color-muted) uppercase">Kārta beidzas</p>
        <p className="mb-3 text-sm text-(--color-muted)">
          Var ieslēgt abas — kārta beidzas, kad sasniegts partiju limits vai beidzas laiks.
        </p>
        <CheckboxField label="Partiju skaits galdā" checked={handsLimitEnabled} onChange={setHandsLimitEnabled}>
          <Input
            className="!mb-0 w-28"
            type="number"
            min={1}
            max={999}
            value={handsPerTable}
            onChange={(e) => setHandsPerTable(Number(e.target.value))}
          />
        </CheckboxField>
        <CheckboxField label="Laiks (minūtēs)" checked={timeLimitEnabled} onChange={setTimeLimitEnabled}>
          <Input
            className="!mb-0 w-28"
            type="number"
            min={1}
            max={1440}
            value={timeMinutes}
            onChange={(e) => setTimeMinutes(Number(e.target.value))}
          />
        </CheckboxField>

        <div className="my-6 border-t border-[#21424a]/80" aria-hidden />

        <div className="mb-5 flex flex-wrap items-end gap-4">
          <div className="min-w-0 flex-1">
            <FormField label="Kārtu skaits" hint="(neaizmirsti iekļaut finālu)">
              <Input
                className="!mb-0 w-28"
                type="number"
                min={1}
                max={999}
                disabled={unlimitedRounds}
                value={maxRounds}
                onChange={(e) => setMaxRounds(Number(e.target.value))}
              />
            </FormField>
          </div>
          <CheckboxField label="bez limita" checked={unlimitedRounds} onChange={setUnlimitedRounds} />
        </div>

        <p className="mb-2 text-xs font-medium tracking-wide text-(--color-muted) uppercase">Lielie punkti galdā</p>
        <p className="mb-3 text-sm text-(--color-muted)">
          Ja rezultāts ir neizšķirts, attiecīgo vietu punkti tiek sadalīti vienādi. 3 spēlētāju galdā tiek izmantotas
          pirmās 3 vietas, 4 spēlētāju galdā — visas 4.
        </p>
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {([1, 2, 3, 4] as const).map((place, i) => (
            <FormField key={place} label={`${place}. vieta`}>
              <Input
                className="!mb-0"
                type="number"
                step="any"
                value={placement[i]}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setPlacement((prev) => {
                    const next = [...prev] as [number, number, number, number];
                    next[i] = Number.isFinite(v) ? v : 0;
                    return next;
                  });
                }}
              />
            </FormField>
          ))}
        </div>

        <RulesMgAccordion />

        <Button
          variant="primary"
          disabled={pending}
          onClick={submit}
          className="!mb-0 mt-6 flex w-full items-center justify-center gap-2 text-center text-base"
        >
          <IconIzveidot className="h-5 w-5 shrink-0" aria-hidden />
          {pending ? 'Izveido…' : 'Izveidot turnīru (1. kārta, nejauša sēdināšana)'}
        </Button>

        {validationError ? (
          <p className="mt-3 text-sm leading-relaxed text-(--color-negative)">{validationError}</p>
        ) : null}
        {error ? <p className="mt-3 text-sm leading-relaxed text-(--color-negative)">{error.message}</p> : null}
      </div>
    </div>
  );
}