import './dateRangeSelect.css';

/*
Sélection d'un créneau de dates (Du ... Au ...) pour les graphiques.
startDate et endDate sont des chaînes 'YYYY-MM-DD'.
*/

// Date du jour (heure locale) au format 'YYYY-MM-DD'
export const toInputDate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

// Créneau par défaut : les 2 derniers jours
export const defaultDateRange = () => {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - 1);
  return { startDate: toInputDate(start), endDate: toInputDate(end) };
};

// Début (00:00:00) et fin (23:59:59.999) du créneau en heure locale
export const getRangeBounds = (startDate, endDate) => {
  const [sy, sm, sd] = startDate.split('-').map(Number);
  const [ey, em, ed] = endDate.split('-').map(Number);
  return {
    start: new Date(sy, sm - 1, sd, 0, 0, 0, 0),
    end: new Date(ey, em - 1, ed, 23, 59, 59, 999),
  };
};

function DateRangeSelect({ startDate, endDate, onChange }) {
  const today = toInputDate(new Date());

  const handleStartChange = (event) => {
    const value = event.target.value;
    if (!value) return;
    // Si la date de début dépasse la date de fin, on décale la fin
    onChange({ startDate: value, endDate: value > endDate ? value : endDate });
  };

  const handleEndChange = (event) => {
    const value = event.target.value;
    if (!value) return;
    // Si la date de fin précède la date de début, on décale le début
    onChange({ startDate: value < startDate ? value : startDate, endDate: value });
  };

  return (
    <div className='DateRangeSelect'>
      <label className='DateRangeField'>
        Du
        <input
          type='date'
          className='DateRangeInput'
          value={startDate}
          max={today}
          onChange={handleStartChange}
        />
      </label>
      <label className='DateRangeField'>
        au
        <input
          type='date'
          className='DateRangeInput'
          value={endDate}
          min={startDate}
          max={today}
          onChange={handleEndChange}
        />
      </label>
    </div>
  );
}

export default DateRangeSelect;
