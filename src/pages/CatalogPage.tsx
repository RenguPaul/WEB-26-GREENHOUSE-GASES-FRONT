
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  ApiError,
  api,
  type CatalogGas,
} from '../api/client';

import { GasCard } from '../components/GasCard';
import type { GreenhouseGas } from '../types/greenhouse';

export function CatalogPage() {
  const navigate = useNavigate();

  const [gases, setGases] = useState<CatalogGas[]>([]);
  const [concentration, setConcentration] = useState(1000);

  const [appliedConcentration, setAppliedConcentration] =
    useState<number | undefined>(undefined);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadCatalog() {
      setLoading(true);
      setError('');

      try {
        const data = await api.catalog(appliedConcentration);

        if (!cancelled) {
          setGases(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Не удалось загрузить каталог',
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadCatalog();

    return () => {
      cancelled = true;
    };
  }, [appliedConcentration]);

  const openGas = (gas: CatalogGas) => {
    navigate(`/?gas=${gas.id}`);
  };

  const deleteGas = async (id: number) => {
    const gas = gases.find((item) => item.id === id);

    if (
      !gas ||
      gas.is_creator !== 1 ||
      deletingId !== null
    ) {
      return;
    }

    const confirmed = window.confirm(
      `Удалить карточку «${gas.name}»?`,
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(id);
    setError('');

    try {
      await api.deleteGas(id);

      setGases((current) =>
        current.filter((item) => item.id !== id),
      );
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        navigate('/auth', {
          state: { returnTo: '/catalog' },
        });
        return;
      }

      setError(
        err instanceof Error
          ? err.message
          : 'Не удалось удалить карточку',
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <header className="page-header">
        <div className="page-header-content">
          <div className="page-label">
            GREENHOUSE GASES
          </div>

          <h1>Каталог</h1>
        </div>
      </header>

      <main className="tile-content">
        <section className="filter-section">
          <h2>Фильтр</h2>

          <form
            className="filter-form"
            onSubmit={(event) => {
              event.preventDefault();
              setAppliedConcentration(concentration);
            }}
          >
            <div className="filter-input-wrapper">
              <label htmlFor="concentration">
                МАКСИМАЛЬНАЯ КОНЦЕНТРАЦИЯ
              </label>

              <div className="filter-row">
                <div className="input-with-unit">
                  <input
                    id="concentration"
                    name="concentration"
                    type="range"
                    min="0"
                    max="10000"
                    step="any"
                    value={concentration}
                    onChange={(event) =>
                      setConcentration(
                        Number(event.target.value),
                      )
                    }
                  />

                  <span>{concentration} ppm</span>
                </div>

                <button type="submit">
                  Фильтр
                </button>
              </div>

              <div className="filter-value">
                Показано: {gases.length}
              </div>
            </div>
          </form>
        </section>

        {error && (
          <p
            className="form-notice error-notice"
            role="alert"
          >
            {error}
          </p>
        )}

        {loading ? (
          <p>Загружаем каталог...</p>
        ) : (
          <section className="tile-grid">
            {gases.length ? (
              gases.map((gas) => {
                const cardGas: GreenhouseGas = {
                  ...gas,
                  is_liked: false,
                };

                return (
                  <div
                    className="prediction-card-container"
                    key={gas.id}
                  >
                    <GasCard
                      gas={cardGas}
                      onOpen={() => openGas(gas)}
                      canDelete={gas.is_creator === 1}
                      onDelete={() => deleteGas(gas.id)}
                      deleting={deletingId === gas.id}
                    />
                  </div>
                );
              })
            ) : (
              <div className="empty-catalog">
                Парниковые газы не найдены.
              </div>
            )}
          </section>
        )}
      </main>
    </>
  );
}
