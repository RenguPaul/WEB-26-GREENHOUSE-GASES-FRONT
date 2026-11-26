
import { useState, type FormEvent } from 'react';

export function AddPage() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [concentration, setConcentration] = useState('');
  const [gwp, setGwp] = useState('');
  const [imageUrl, setImageUrl] = useState('/media/default-greenhouse.jpg');
  const [videoUrl, setVideoUrl] = useState('/media/default-greenhouse.mp4');
  const [result, setResult] = useState<number | null>(null);
  const [notice, setNotice] = useState('');

  const calculate = () => {
    const value = Number(concentration);

    if (!concentration || !Number.isFinite(value)) {
      setResult(null);
    } else if (value <= 0) {
      setResult(0);
    } else {
      setResult(Number((3 * Math.log2(value / 280)).toFixed(1)));
    }
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    calculate();
    setNotice(
      'Заявка проверена. В лабораторной работе №5 данные сохраняются в демонстрационном режиме.',
    );
  };

  return (
    <>
      <header className="page-header">
        <div className="page-header-content">
          <div className="page-label">GREENHOUSE GASES</div>
          <h1>Новая заявка</h1>
        </div>

        <div className="status-badge">создание</div>
      </header>

      <main className="add-content">
        {notice && (
          <p className="form-notice" role="status">
            {notice}
          </p>
        )}

        <section className="form-section">
          <h2>Медиафайлы</h2>

          <div className="upload-grid">
            <label className="upload-box">
              <img
                className="request-upload-media"
                src={imageUrl}
                alt="Фото парникового газа"
              />

              <div className="upload-overlay">
                <div className="upload-icon">▧</div>
                <div className="upload-text">Выбрать фото</div>
              </div>

              <input
                type="file"
                className="file-input"
                accept="image/*"
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0];

                  if (file) {
                    setImageUrl(URL.createObjectURL(file));
                  }
                }}
              />
            </label>

            <label className="upload-box">
              <video
                className="request-upload-media"
                src={videoUrl}
                autoPlay
                muted
                loop
                playsInline
              />

              <div className="upload-overlay">
                <div className="upload-icon">▶</div>
                <div className="upload-text">Выбрать видео</div>
              </div>

              <input
                type="file"
                className="file-input"
                accept="video/*"
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0];

                  if (file) {
                    setVideoUrl(URL.createObjectURL(file));
                  }
                }}
              />
            </label>
          </div>
        </section>

        <section className="form-section">
          <h2>Парниковый газ</h2>

          <form className="add-form" onSubmit={submit}>
            <div className="form-fields-grid">
              <div className="form-field full-width">
                <label className="field-label" htmlFor="name">
                  Название
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  className="field-input"
                  placeholder="Например, Углекислый газ"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </div>

              <div className="form-field full-width">
                <label className="field-label" htmlFor="short_description">
                  Краткая информация
                </label>

                <textarea
                  id="short_description"
                  name="short_description"
                  className="field-input field-textarea"
                  placeholder="Краткая информация о парниковом газе"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label className="field-label" htmlFor="concentration">
                  Концентрация, ppm
                </label>

                <input
                  id="concentration"
                  name="concentration"
                  type="number"
                  step="0.01"
                  min="0"
                  className="field-input"
                  value={concentration}
                  onChange={(event) => setConcentration(event.target.value)}
                  onBlur={calculate}
                  placeholder="Например, 420"
                  required
                />
              </div>

              <div className="form-field">
                <label className="field-label" htmlFor="gwp">
                  Потенциал GWP100
                </label>

                <input
                  id="gwp"
                  name="global_warming_potential_100y"
                  type="number"
                  step="0.01"
                  min="0"
                  className="field-input"
                  value={gwp}
                  onChange={(event) => setGwp(event.target.value)}
                  placeholder="Например, 1"
                  required
                />
              </div>
            </div>

            <div className="result-card">
              <span className="result-label">
                РАСЧЁТ ИЗМЕНЕНИЯ ТЕМПЕРАТУРЫ
              </span>

              <strong>
                {result === null
                  ? '—'
                  : `${result > 0 ? '+' : ''}${result.toFixed(1)} °C`}
              </strong>
            </div>

            <button type="submit" className="primary-button">
              Опубликовать
            </button>
          </form>
        </section>
      </main>
    </>
  );
}
