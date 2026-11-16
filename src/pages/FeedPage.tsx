import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { GREENHOUSE_GASES_MOCK } from '../data/mock';

export function FeedPage() {
  const [gases, setGases] = useState(GREENHOUSE_GASES_MOCK);
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedId = Number(searchParams.get('gas'));
  const foundIndex = gases.findIndex((item) => item.id === requestedId);
  const activeIndex = foundIndex >= 0 ? foundIndex : 0;
  const gas = gases[activeIndex];

  const selectGas = (index: number) => {
    if (!gases.length) return;
    const wrappedIndex = (index + gases.length) % gases.length;
    setSearchParams({ gas: String(gases[wrappedIndex].id) });
  };

  const toggleLike = () => {
    setGases((current) => current.map((item) => item.id === gas.id
      ? {
          ...item,
          is_liked: !item.is_liked,
          likes_count: Math.max(0, item.likes_count + (item.is_liked ? -1 : 1)),
        }
      : item));
  };

  if (!gas) return <div className="empty-catalog">Парниковые газы не найдены.</div>;

  return (
    <main className="feed-media">
      {gas.video_url ? (
        <video
          key={gas.video_url}
          className="feed-video"
          autoPlay muted loop playsInline
          poster={gas.image_url || '/media/default-greenhouse.jpg'}
          onError={(event) => { event.currentTarget.style.display = 'none'; }}
        >
          <source src={gas.video_url} type="video/mp4" />
        </video>
      ) : (
        <img className="feed-video" src={gas.image_url || '/media/default-greenhouse.jpg'} alt={gas.name} />
      )}

      <div className="feed-overlay">
        <div className="brand-name">GREENHOUSE GASES</div>

        <div className="feed-content">
          <h1 className="feed-title">{gas.name}</h1>

          <div className="gas-chips" aria-label="Выбрать парниковый газ">
            {gases.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectGas(index)}
                aria-pressed={index === activeIndex}
                title={`Показать ${item.name}`}
                className={index === activeIndex ? 'gas-chip-active' : ''}
              >
                {item.formula}
              </button>
            ))}
          </div>

          <div className="feed-description">
            <input type="checkbox" id="description-toggle" className="description-toggle" />
            <div className="description-content">
              <div className="description-short">{gas.short_description || 'Описание отсутствует.'}</div>
              <div className="description-full">{gas.short_description || 'Описание отсутствует.'}</div>
              <label htmlFor="description-toggle" className="description-button description-more">Больше</label>
              <label htmlFor="description-toggle" className="description-button description-less">Меньше</label>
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
            <div className="feed-info-value">{gas.concentration_ppm ?? '—'}</div>
            <div className="feed-info-label">ppm</div>
          </div>
          <div className="feed-info-item">
            <div className="feed-info-value">{gas.global_warming_potential_100y ?? '—'}</div>
            <div className="feed-info-label">GWP100</div>
          </div>
          <div className="feed-info-item">
            <div className="feed-info-value">
              {gas.temperature_change_c > 0 ? '+' : ''}{gas.temperature_change_c.toFixed(1)}
            </div>
            <div className="feed-info-label">°C</div>
          </div>
          <button type="button" className="like-row" onClick={toggleLike} aria-label="Поставить лайк">
            <span className="heart">{gas.is_liked ? '♥' : '♡'}</span>
            <span className="like-count">{gas.likes_count}</span>
          </button>
        </div>
      </div>
    </main>
  );
}
