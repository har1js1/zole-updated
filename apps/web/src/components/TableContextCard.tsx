import { IconGalds } from './NavIcons';
import { homeAccentBar, homeBlockIcon, homeBlockShell } from './homeBlock';

type TableContextCardProps = {
  tableName: string;
  players: string[];
  roundDealer?: string;
  showTableSwitcher?: boolean;
  tables?: { name: string }[];
  selectedTableIndex?: number;
  onSelectTable?: (index: number) => void;
};

export function TableContextCard({
  tableName,
  players,
  roundDealer,
  showTableSwitcher,
  tables,
  selectedTableIndex,
  onSelectTable,
}: TableContextCardProps) {
  return (
    <div className={`mb-4 flex items-stretch ${homeBlockShell}`}>
      <div className={`w-1 shrink-0 ${homeAccentBar.gold}`} aria-hidden />
      <div className="flex min-w-0 flex-1 gap-3 p-4 md:p-5">
        <div className={`${homeBlockIcon} text-(--color-gold)`}>
          <IconGalds className="h-6 w-6" strokeWidth={1.5} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium tracking-wide text-(--color-muted) uppercase">Tavs galds</p>
          <p className="mt-0.5 text-xl font-semibold text-(--color-gold)">{tableName}</p>
          <p className="mt-2 text-xs text-(--color-muted)">Spēlētāji · dalītājs šai kārtai izcelts</p>
          <ul className="mt-1.5 flex flex-wrap gap-1.5" aria-label="Spēlētāji pie galda">
            {players.map((p) => {
              const isDealer = roundDealer === p;
              return (
                <li
                  key={p}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-sm font-medium ${
                    isDealer
                      ? 'border-(--color-gold) bg-(--color-gold)/15 text-(--color-fg) ring-1 ring-(--color-gold)/40'
                      : 'border-[#21424a] bg-[#0b1f25]/80 text-(--color-fg)'
                  }`}
                >
                  {p}
                  {isDealer ? (
                    <span className="text-[10px] font-semibold tracking-wide text-(--color-gold) uppercase">
                      Dalītājs
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>

          {showTableSwitcher && tables && tables.length > 1 && onSelectTable ? (
            <div className="mt-4 border-t border-[#21424a]/70 pt-3">
              <p className="mb-2 text-xs font-medium text-(--color-muted)">Pārslēgt galdu (rīkotājs)</p>
              <div className="flex flex-wrap gap-2">
                {tables.map((t, i) => (
                  <button
                    key={t.name}
                    type="button"
                    className={`cursor-pointer rounded-lg border px-3 py-2 text-sm font-medium transition ${
                      i === selectedTableIndex
                        ? 'border-(--color-gold) bg-(--color-gold)/15 text-(--color-fg)'
                        : 'border-[#21424a] text-(--color-muted) hover:border-[#2f5a64] hover:text-(--color-fg)'
                    }`}
                    onClick={() => onSelectTable(i)}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}