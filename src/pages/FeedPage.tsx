import { useEffect, useState } from 'react';
import {
  useNavigate,
  useSearchParams,
} from 'react-router-dom';

import {
  ApiError,
  api,
  type PublishedGas,
} from '../api/client';


export function FeedPage() {
  const [gases, setGases] = useState<PublishedGas[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchParams, setSearchParams] =
    useSearchParams();

  const navigate = useNavigate();

  const requestedId = Number(searchParams.get('gas'));

  useEffect(() => {
    let cancelled = false;

    async function loadGases() {
      try {
        const data = await api.publishedGases();

        if (!cancelled) {
          setGases(data);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Не удалось загрузить ленту',
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadGases();

    return () => {
      cancelled = true;
    };
  }, []);


  const foundIndex = gases.findIndex(
    (item) => item.id === requestedId,
  );

  const activeIndex = foundIndex >= 0 ? foundIndex : 0;
  const gas = gases[activeIndex];


  const selectGas = (index: number) => {
    if (!gases.length) {
      return;
    }

    const wrappedIndex =
      (index + gases.length) % gases.length;

    setSearchParams({
      gas: String(gases[wrappedIndex].id),
    });
  };


  const toggleLike = async () => {
    if (!gas) {
      return;
    }

    const currentlyLiked = Boolean(gas.is_liked);
    const nextValue: 0 | 1 =
      currentlyLiked ? 0 : 1;

    try {
      const result = await api.like(
        gas.id,
        nextValue,
      );

      setGases((current) =>
        current.map((item) =>
          item.id === gas.id
            ? {
                ...item,
                is_liked: nextValue,
                likes_count: result.likes_count,
              }
            : item,
        ),
      );
    } catch (err) {
      if (
        err instanceof ApiError &&
        err.status === 401
      ) {
        navigate('/auth', {
          state: {
            returnTo: `/?gas=${gas.id}`,
          },
        });

        return;
      }

      setError(
        err instanceof Error
          ? err.message
          : 'Не удалось изменить лайк',
      );
    }
  };


  if (loading) {
    return (
      <main className="feed-media">
        <div className="feed-overlay">
          <p>Загружаем опубликованные записи...</p>
        </div>
      </main>
    );
  }


  if (error && !gas) {
    return (
      <main className="empty-catalog">
        <p>{error}</p>

        <button
          className="primary-button"
          onClick={() => window.location.reload()}
        >
          Повторить
        </button>
      </main>
    );
  }


  if (!gas) {
    return (
      <main className="empty-catalog">
        Опубликованных парниковых газов пока нет.
      </main>
    );
  }


  return (
    <main className="feed-media">
      {gas.video_url ? (
        <video
          key={gas.video_url}
          className="feed-video"
          autoPlay
          muted
          loop
          playsInline
          poster={
            gas.image_url ||
            '/static/media/default-greenhouse.jpg'
          }
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        >
          <source
            src={gas.video_url}
            type="video/mp4"
          />
        </video>
      ) : (
        <img
          className="feed-video"
          src={
            gas.image_url ||
            '/static/media/default-greenhouse.jpg'
          }
          alt={gas.name}
        />
      )}

      <div className="feed-overlay">
        <div className="brand-name">
          GREENHOUSE GASES
        </div>

        <div className="feed-content">
          <h1 className="feed-title">
            {gas.name}
          </h1>

          <div
            className="gas-chips"
            aria-label="Выбрать парниковый газ"
          >
            {gases.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectGas(index)}
                aria-pressed={index === activeIndex}
                title={`Показать ${item.name}`}
                className={
                  index === activeIndex
                    ? 'gas-chip-active'
                    : ''
                }
              >
                {item.formula || item.name}
              </button>
            ))}
          </div>

          <div className="feed-description">
            <input
              type="checkbox"
              id="description-toggle"
              className="description-toggle"
            />

            <div className="description-content">
              <div className="description-short">
                {gas.short_description ||
                  'Описание отсутствует.'}
              </div>

              <div className="description-full">
                {gas.short_description ||
                  'Описание отсутствует.'}
              </div>

              <label
                htmlFor="description-toggle"
                className="description-button description-more"
              >
                Больше
              </label>

              <label
                htmlFor="description-toggle"
                className="description-button description-less"
              >
                Меньше
              </label>
            </div>

            <button
              type="button"
              className="next-button"
              aria-label="Следующий газ"
              title="Следующий газ"
              onClick={() =>
                selectGas(activeIndex + 1)
              }
            >
              →
            </button>
          </div>
        </div>

        <div className="feed-info">
          <div className="feed-info-item">
            <div className="feed-info-value">
              {gas.concentration_ppm ?? '—'}
            </div>

            <div className="feed-info-label">
              ppm
            </div>
          </div>

          <div className="feed-info-item">
            <div className="feed-info-value">
              {gas.global_warming_potential_100y ?? '—'}
            </div>

            <div className="feed-info-label">
              GWP100
            </div>
          </div>

          <div className="feed-info-item">
            <div className="feed-info-value">
              {gas.temperature_change_c == null
                ? '—'
                : `${
                    gas.temperature_change_c > 0
                      ? '+'
                      : ''
                  }${gas.temperature_change_c.toFixed(1)}`}
            </div>

            <div className="feed-info-label">
              °C
            </div>
          </div>

          <button
            type="button"
            className="like-row"
            onClick={toggleLike}
            aria-label="Поставить или убрать лайк"
          >
            <span className="heart">
              {gas.is_liked ? '♥' : '♡'}
            </span>

            <span className="like-count">
              {gas.likes_count}
            </span>
          </button>
        </div>
      </div>
    </main>
  );
}