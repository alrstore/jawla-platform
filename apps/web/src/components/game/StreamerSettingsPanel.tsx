/** لوحة إعدادات الستريمر — نمط موحّد لكل ألعاب المنصة.
 *  حقول رقمية (منزلق مع القيمة)، مفاتيح تشغيل/إيقاف، وحقول نصية،
 *  مع ملخص قراءة فقط يعرضه اللاعبون. كل لعبة تبني حقولها من
 *  إعداداتها الخاصة وتمررها هنا، فتبقى الواجهة واحدة. */
import { useId } from 'react';

export interface SettingsField {
  key: string;
  label: string;
  kind: 'number' | 'toggle' | 'text';
  value: number | boolean | string;
  min?: number;
  max?: number;
  step?: number;
  /** توضيح قصير تحت الحقل */
  hint?: string;
  disabled?: boolean;
  onChange: (value: number | boolean | string) => void;
}

export function StreamerSettingsPanel({
  title = 'إعدادات الستريمر',
  fields,
  note,
}: {
  title?: string;
  fields: SettingsField[];
  note?: string;
}) {
  return (
    <div>
      <h3 className="font-display text-lg font-black">{title}</h3>
      {note && <p className="mt-1 text-sm leading-7 text-muted">{note}</p>}
      <div className="mt-4 space-y-4">
        {fields.map((f) => (
          <SettingsRow key={f.key} field={f} />
        ))}
      </div>
    </div>
  );
}

function SettingsRow({ field }: { field: SettingsField }) {
  const id = useId();
  if (field.kind === 'number') {
    const v = typeof field.value === 'number' ? field.value : 0;
    return (
      <div>
        <label htmlFor={id} className="mb-1.5 flex items-center justify-between text-sm font-black">
          <span>{field.label}</span>
          <span className="font-latin rounded-full bg-white/10 px-2.5 py-0.5 text-sm" dir="ltr">
            {v}
          </span>
        </label>
        <input
          id={id}
          type="range"
          min={field.min ?? 0}
          max={field.max ?? 100}
          step={field.step ?? 1}
          value={v}
          disabled={field.disabled}
          onChange={(e) => field.onChange(Number(e.target.value))}
          className="w-full accent-[#0077FF] disabled:opacity-40"
        />
        {field.hint && <p className="text-xs font-bold text-muted">{field.hint}</p>}
      </div>
    );
  }
  if (field.kind === 'toggle') {
    const on = field.value === true;
    return (
      <div className="flex items-center justify-between gap-3">
        <div>
          <span className="block text-sm font-black">{field.label}</span>
          {field.hint && <span className="text-xs font-bold text-muted">{field.hint}</span>}
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label={field.label}
          disabled={field.disabled}
          onClick={() => field.onChange(!on)}
          className={`relative h-8 w-14 shrink-0 rounded-full transition ${
            on ? 'bg-brand-gradient' : 'bg-white/15'
          } disabled:opacity-40`}
        >
          <span
            className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${
              on ? 'left-7' : 'left-1'
            }`}
          />
        </button>
      </div>
    );
  }
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-black">
        {field.label}
      </label>
      <input
        id={id}
        type="text"
        value={typeof field.value === 'string' ? field.value : ''}
        disabled={field.disabled}
        maxLength={24}
        onChange={(e) => field.onChange(e.target.value)}
        className="w-full rounded-xl border border-surface bg-brand-night px-4 py-2.5 font-black text-white focus:border-brand-blue focus:outline-none disabled:opacity-40"
      />
      {field.hint && <p className="mt-1 text-xs font-bold text-muted">{field.hint}</p>}
    </div>
  );
}

/** ملخص قراءة فقط لإعدادات اللعبة — ما يراه اللاعبون. */
export function StreamerSettingsSummary({
  items,
}: {
  items: { label: string; value: string }[];
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((it) => (
        <span
          key={it.label}
          className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-black text-muted"
        >
          {it.label}: <span className="text-white">{it.value}</span>
        </span>
      ))}
    </div>
  );
}
