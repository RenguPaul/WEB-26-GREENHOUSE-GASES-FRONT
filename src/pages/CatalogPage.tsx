
import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  useAppDispatch,
  useAppSelector,
} from '../app/hooks';

import { GasCard } from '../components/GasCard';

import {
  loadCatalog,
  removeGas,
} from '../features/gases/gasesSlice';

import { setFilter } from '../features/filters/filterSlice';

import type { GreenhouseGas } from '../types/greenhouse';

export function CatalogPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  // Список записей из Redux.
  const gases = useAppSelector(
    (state) => state.gases.catalog,
  );

  // Состояние загрузки каталога.
  const loading = useAppSelector(
    (state) => state.gases.catalogLoading,
  );

  // Ошибка загрузки или удаления.
  const error = useAppSelector(
    (state) => state.gases.catalogError,
  );

  // Фильтры хранятся в Redux.
  const filters = useAppSelector(
    (state) => state.filters,
  );

  const user = useAppSelector(
    (state) => state.auth.user,
  );

  // Локально храним только ID удаляемой карточки.
  const [deletingId, setDeletingId] =
    useState<number | null>(null);

  // Первичная загрузка каталога.
  useEffect(() => {
    dispatch(
      loadCatalog({
        name: filters.name,
        concentration: filters.concentrationLimit,
      }),
    );
  }, [dispatch]);

  // Применение фильтров.
  const applyFilter = (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    dispatch(
      loadCatalog({
        name: filters.name,
        concentration: filters.concentrationLimit,
      }),
    );
  };

  // Переход к выбранному газу в ленте.
  const openGas = (gas: GreenhouseGas) => {
    navigate(`/?gas=${gas.id}`);
  };

  // Удаление собственной записи.
  const deleteGas = async (id: number) => {
    const gas = gases.find(
      (item) => item.id === id,
    );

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

    // Для удаления необходима авторизация.
    if (!user) {
      navigate('/auth', {
        state: {
          returnTo: '/catalog',
        },
      });

      return;
    }

    setDeletingId(id);

    try {
      const result = await dispatch(removeGas(id));

      if (removeGas.rejected.match(result)) {
        const message = (
          result.payload ??
          result.error.message ??
          ''
        ).toLowerCase();

        if (
          message.includes('401') ||
          message.includes('unauthorized') ||
          message.includes('авторизац')
        ) {
          navigate('/auth', {
            state: {
              returnTo: '/catalog',
            },
          });
        }
      }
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
            onSubmit={applyFilter}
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
                    min="1"
                    max="10000"
                    step="any"
                    value={filters.concentrationLimit}
                    onChange={(event) => {
                      dispatch(
                        setFilter({
                          concentrationLimit: Number(
                            event.target.value,
                          ),
                        }),
                      );
                    }}
                  />

                  <span>
                    {filters.concentrationLimit} ppm
                  </span>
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
            {gases.length > 0 ? (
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
