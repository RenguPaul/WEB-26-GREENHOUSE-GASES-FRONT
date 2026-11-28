
import { useEffect } from 'react';
import {
  useNavigate,
  useSearchParams,
} from 'react-router-dom';

import {
  useAppDispatch,
  useAppSelector,
} from '../app/hooks';

import {
  loadFeed,
  toggleGasLike,
} from '../features/gases/gasesSlice';

import { toMediaUrl } from '../shared/api/http';

export function FeedPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [searchParams, setSearchParams] = useSearchParams();

  const gases = useAppSelector((state) => state.gases.feed);
  const loading = useAppSelector(
    (state) => state.gases.feedLoading,
  );
  const error = useAppSelector(
    (state) => state.gases.feedError,
  );
  const source = useAppSelector(
    (state) => state.gases.source,
  );

  const user = useAppSelector(
    (state) => state.auth.user,
  );

  const requestedId = Number(searchParams.get('gas'));

  useEffect(() => {
    dispatch(loadFeed());
  }, [dispatch]);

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

    if (!user && source !== 'mock') {
      navigate('/auth', {
        state: {
          returnTo: `/?gas=${gas.id}`,
        },
      });

      return;
    }

    const result = await dispatch(
      toggleGasLike({
        id: gas.id,
        liked: Boolean(gas.is_liked),
      }),
    );

    if (
      toggleGasLike.rejected.match(result) &&
      !user
    ) {
      navigate('/auth', {
        state: {
          returnTo: `/?gas=${gas.id}`,
        },
      });
    }
  };

  if (loading && !gas) {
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
          type="button"
          onClick={() => dispatch(loadFeed())}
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

  const imageUrl = toMediaUrl(gas.image_url);
  const videoUrl = toMediaUrl(gas.video_url);

  return (
    <main className="feed-media">
      {gas.video_url ? (
        <video
          key={videoUrl}
          className="feed-video"
          autoPlay
          muted
          loop
          playsInline
          poster={imageUrl}
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        >
          <source
            src={videoUrl}
            type="video/mp4"
          />
        </video>
      ) : (
        <img
          className="feed-video"
          src={imageUrl}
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
              onClick={() => selectGas(activeIndex + 1)}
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
