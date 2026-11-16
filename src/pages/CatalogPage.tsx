import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GasCard } from '../components/GasCard';
import { GREENHOUSE_GASES_MOCK } from '../data/mock';

export function CatalogPage() {
  const navigate = useNavigate();
  const [concentration, setConcentration] = useState(0);
  const [appliedConcentration, setAppliedConcentration] = useState(0);

  const filtered = useMemo(
    () => appliedConcentration === 0
      ? GREENHOUSE_GASES_MOCK
      : GREENHOUSE_GASES_MOCK.filter((gas) => gas.concentration_ppm >= appliedConcentration),
    [appliedConcentration],
  );

  return (
    <>
      <header className="page-header">
        <div className="page-header-content">
          <div className="page-label">GREENHOUSE GASES</div>
          <h1>Каталог</h1>
        </div>
      </header>

      <main className="tile-content">
        <section className="filter-section">
          <h2>Фильтр</h2>
          <form className="filter-form" onSubmit={(event) => { event.preventDefault(); setAppliedConcentration(concentration); }}>
            <div className="filter-input-wrapper">
              <label htmlFor="concentration">КОНЦЕНТРАЦИЯ</label>
              <div className="filter-row">
                <div className="input-with-unit">
                  <input
                    id="concentration"
                    name="concentration"
                    type="range"
                    min="0"
                    max="1000"
                    step="1"
                    value={concentration}
                    onChange={(event) => setConcentration(Number(event.target.value))}
                  />
                  <span>{concentration} ppm</span>
                </div>
                <button type="submit">Фильтр</button>
              </div>
              <div className="filter-value">Показано: {filtered.length}</div>
            </div>
          </form>
        </section>

        <section className="tile-grid">
          {filtered.length ? filtered.map((gas) => (
            <div className="prediction-card-container" key={gas.id}>
              <GasCard gas={gas} onOpen={(item) => navigate(`/?gas=${item.id}`)} />
            </div>
          )) : (
            <div className="empty-catalog">Парниковые газы не найдены.</div>
          )}
        </section>
      </main>
    </>
  );
}
