import { useMemo, useState } from 'react';
import { highestRentTablePoints } from './data/rentTable2026';
import type { KitchenLength, WwsInput } from './types';
import { calculateWws, defaultInput, formatCurrency } from './utils/wws';
import './index.css';

type NumberField = {
  key: keyof WwsInput;
  label: string;
  suffix?: string;
  step?: number;
  min?: number;
  hint?: string;
};

const livingFields: NumberField[] = [
  { key: 'privateLivingArea', label: 'Eigen vertrekken', suffix: 'm2', step: 0.25 },
  { key: 'sharedLivingArea', label: 'Gedeelde vertrekken', suffix: 'm2', step: 0.25 },
  { key: 'sharedLivingUsers', label: 'Aantal gebruikers gedeelde vertrekken', step: 1, min: 1 },
  { key: 'privateOtherArea', label: 'Eigen overige ruimten', suffix: 'm2', step: 0.25 },
  { key: 'sharedOtherArea', label: 'Gedeelde overige ruimten', suffix: 'm2', step: 0.25 },
  { key: 'sharedOtherUsers', label: 'Aantal gebruikers gedeelde overige ruimten', step: 1, min: 1 },
];

const climateFields: NumberField[] = [
  { key: 'heatedRooms', label: 'Eigen verwarmde vertrekken', step: 1 },
  { key: 'heatedOtherSpaces', label: 'Eigen verwarmde overige ruimten', step: 1 },
  { key: 'cooledRooms', label: 'Eigen gekoelde vertrekken', step: 1 },
  { key: 'sharedHeatedRooms', label: 'Gedeelde verwarmde vertrekken', step: 1 },
  { key: 'sharedThermalUsers', label: 'Aantal gebruikers gedeelde verwarming', step: 1, min: 1 },
  {
    key: 'energyPoints',
    label: 'Energieprestatiepunten',
    step: 0.25,
    hint: 'Vul hier de punten uit het beleidsboek in voor label, EP-online of bouwjaarroute.',
  },
];

const kitchenOptions: Array<{ value: KitchenLength; label: string }> = [
  { value: 'none', label: 'Geen keuken' },
  { value: 'lt1', label: 'Aanrecht korter dan 1 m' },
  { value: 'from1to2', label: 'Aanrecht 1 tot 2 m' },
  { value: 'gte2', label: 'Aanrecht 2 m of langer' },
];

const kitchenFields: NumberField[] = [
  { key: 'privateKitchenQuality', label: 'Extra kwaliteit eigen keuken', step: 0.25 },
  { key: 'sharedKitchenQuality', label: 'Extra kwaliteit gedeelde keuken', step: 0.25 },
  { key: 'sharedKitchenUsers', label: 'Aantal gebruikers gedeelde keuken', step: 1, min: 1 },
];

const sanitaryFields: NumberField[] = [
  { key: 'privateToilets', label: 'Eigen toiletten', step: 1 },
  { key: 'privateShowers', label: 'Eigen douches', step: 1 },
  { key: 'privateBaths', label: 'Eigen baden', step: 1 },
  { key: 'privateWashbasins', label: 'Eigen wastafels', step: 1 },
  { key: 'privateSanitaryQuality', label: 'Extra kwaliteit eigen sanitair', step: 0.25 },
  { key: 'sharedToilets', label: 'Gedeelde toiletten', step: 1 },
  { key: 'sharedShowers', label: 'Gedeelde douches', step: 1 },
  { key: 'sharedBaths', label: 'Gedeelde baden', step: 1 },
  { key: 'sharedWashbasins', label: 'Gedeelde wastafels', step: 1 },
  { key: 'sharedSanitaryQuality', label: 'Extra kwaliteit gedeeld sanitair', step: 0.25 },
  { key: 'sharedSanitaryUsers', label: 'Aantal gebruikers gedeeld sanitair', step: 1, min: 1 },
];

const outdoorFields: NumberField[] = [
  { key: 'privateOutdoorArea', label: 'Eigen buitenruimte', suffix: 'm2', step: 0.25 },
  { key: 'sharedOutdoorArea', label: 'Gedeelde buitenruimte', suffix: 'm2', step: 0.25 },
  { key: 'sharedOutdoorUsers', label: 'Aantal gebruikers gedeelde buitenruimte', step: 1, min: 1 },
];

const manualFields: NumberField[] = [
  { key: 'wozPoints', label: 'WOZ-punten', step: 0.25 },
  { key: 'renovationPoints', label: 'Renovatiepunten', step: 0.25 },
  { key: 'disabilityPoints', label: 'Punten voor gehandicaptenvoorzieningen', step: 0.25 },
  { key: 'monumentPoints', label: 'Monumentpunten', step: 0.25 },
  { key: 'otherPoints', label: 'Overige beleidsboekpunten', step: 0.25 },
];

function App() {
  const [input, setInput] = useState<WwsInput>(defaultInput);
  const result = useMemo(() => calculateWws(input), [input]);

  const updateNumber = (key: keyof WwsInput, value: string) => {
    setInput((current) => ({
      ...current,
      [key]: value === '' ? 0 : Number(value),
    }));
  };

  const updateKitchen = (key: 'privateKitchenLength' | 'sharedKitchenLength', value: KitchenLength) => {
    setInput((current) => ({ ...current, [key]: value }));
  };

  const reset = () => setInput(defaultInput);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">WWS onzelfstandige woonruimte 2026</p>
          <h1>Huurprijs berekenen</h1>
        </div>
        <button className="secondary-button" type="button" onClick={reset}>
          Reset
        </button>
      </header>

      <main className="layout">
        <section className="input-panel" aria-label="WWS invoer">
          <Section title="Oppervlakte" fields={livingFields} input={input} onNumberChange={updateNumber} />

          <Section title="Verwarming, koeling en energie" fields={climateFields} input={input} onNumberChange={updateNumber} />

          <fieldset className="section">
            <legend>Keuken</legend>
            <div className="field-grid">
              <label className="field">
                <span>Eigen keuken</span>
                <select
                  value={input.privateKitchenLength}
                  onChange={(event) => updateKitchen('privateKitchenLength', event.target.value as KitchenLength)}
                >
                  {kitchenOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Gedeelde keuken</span>
                <select
                  value={input.sharedKitchenLength}
                  onChange={(event) => updateKitchen('sharedKitchenLength', event.target.value as KitchenLength)}
                >
                  {kitchenOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              {kitchenFields.map((field) => (
                <NumberInput key={field.key} field={field} input={input} onChange={updateNumber} />
              ))}
            </div>
          </fieldset>

          <Section title="Sanitair" fields={sanitaryFields} input={input} onNumberChange={updateNumber} />
          <Section title="Buitenruimte" fields={outdoorFields} input={input} onNumberChange={updateNumber} />
          <Section title="Handmatige beleidsboekposten" fields={manualFields} input={input} onNumberChange={updateNumber} />
        </section>

        <aside className="result-panel" aria-label="Resultaat">
          <div className="result-sticky">
            <div className="result-hero">
              <span>Maximale kale huurprijs</span>
              <strong>{formatCurrency(result.maximumRent)}</strong>
              <small>per maand volgens de tabel per 1 januari 2026</small>
            </div>

            <div className="score-row">
              <div>
                <span>Totaal punten</span>
                <strong>{result.totalPoints}</strong>
              </div>
              <div>
                <span>Voor afronding</span>
                <strong>{result.rawPoints.toFixed(2)}</strong>
              </div>
            </div>

            {result.totalPoints > highestRentTablePoints && (
              <p className="notice">
                De Excel-tabel loopt tot {highestRentTablePoints} punten. De huurprijs wordt daarom getoond voor
                {` ${result.rentTableCappedAt} `}punten.
              </p>
            )}

            <div className="breakdown">
              <h2>Puntenopbouw</h2>
              {result.rubrics.map((rubric) => (
                <details key={rubric.id} open={rubric.points !== 0}>
                  <summary>
                    <span>{rubric.label}</span>
                    <strong>{rubric.points.toFixed(2)}</strong>
                  </summary>
                  <p>{rubric.explanation}</p>
                </details>
              ))}
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}

function Section({
  title,
  fields,
  input,
  onNumberChange,
}: {
  title: string;
  fields: NumberField[];
  input: WwsInput;
  onNumberChange: (key: keyof WwsInput, value: string) => void;
}) {
  return (
    <fieldset className="section">
      <legend>{title}</legend>
      <div className="field-grid">
        {fields.map((field) => (
          <NumberInput key={field.key} field={field} input={input} onChange={onNumberChange} />
        ))}
      </div>
    </fieldset>
  );
}

function NumberInput({
  field,
  input,
  onChange,
}: {
  field: NumberField;
  input: WwsInput;
  onChange: (key: keyof WwsInput, value: string) => void;
}) {
  const value = input[field.key];

  return (
    <label className="field">
      <span>{field.label}</span>
      <div className="number-control">
        <input
          type="number"
          min={field.min ?? 0}
          step={field.step ?? 1}
          value={typeof value === 'number' ? value : 0}
          onChange={(event) => onChange(field.key, event.target.value)}
        />
        {field.suffix && <em>{field.suffix}</em>}
      </div>
      {field.hint && <small>{field.hint}</small>}
    </label>
  );
}

export default App;
