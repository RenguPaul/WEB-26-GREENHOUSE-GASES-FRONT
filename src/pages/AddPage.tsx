
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react';

import { useNavigate } from 'react-router-dom';

import {
  ApiError,
  api,
  type DraftResponse,
} from '../api/client';

const IS_PAGES_DEMO = import.meta.env.MODE === 'pages';

const DEFAULT_IMAGE =
  `${import.meta.env.BASE_URL}media/default-greenhouse.jpg`;

const DEFAULT_VIDEO =
  `${import.meta.env.BASE_URL}media/default-greenhouse.mp4`;

async function getDefaultFile(
  url: string,
  filename: string,
  mimeType: string,
): Promise<File> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Не удалось загрузить файл ${filename}`);
  }

  const blob = await response.blob();

  return new File([blob], filename, {
    type: blob.type || mimeType,
  });
}

export function AddPage() {
  const navigate = useNavigate();

  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const [draftId, setDraftId] = useState<number | null>(null);

  const [name, setName] = useState('');
  const [formula, setFormula] = useState('');
  const [description, setDescription] = useState('');
  const [concentration, setConcentration] = useState('');
  const [gwp, setGwp] = useState('');

  const [image, setImage] = useState<File | null>(null);
  const [video, setVideo] = useState<File | null>(null);

  const [imagePreview, setImagePreview] = useState(DEFAULT_IMAGE);
  const [videoPreview, setVideoPreview] = useState(DEFAULT_VIDEO);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (IS_PAGES_DEMO) {
      setLoading(false);
      setNotice(
        'Демонстрационный режим: публикация доступна в локальной версии с подключённым backend.',
      );
      return;
    }

    let cancelled = false;

    async function restoreDraft() {
      try {
        const draft: DraftResponse | null = await api.myDraft();

        if (!draft || cancelled) return;

        setDraftId(draft.id);
        setName(draft.name);
        setFormula(draft.formula || '');
        setDescription(draft.short_description || '');

        setConcentration(
          draft.concentration_ppm == null
            ? ''
            : String(draft.concentration_ppm),
        );

        setGwp(
          draft.global_warming_potential_100y == null
            ? ''
            : String(draft.global_warming_potential_100y),
        );

        setImagePreview(draft.image_url || DEFAULT_IMAGE);
        setVideoPreview(draft.video_url || DEFAULT_VIDEO);

        setNotice(
          'Найден сохранённый черновик. Проверьте характеристики и опубликуйте его.',
        );
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          navigate('/auth', {
            replace: true,
            state: { returnTo: '/add' },
          });
          return;
        }

        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Не удалось загрузить черновик',
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void restoreDraft();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  useEffect(() => {
    if (!image) return;

    const url = URL.createObjectURL(image);
    setImagePreview(url);

    return () => URL.revokeObjectURL(url);
  }, [image]);

  useEffect(() => {
    if (!video) return;

    const url = URL.createObjectURL(video);
    setVideoPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [video]);

  const publish = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError('');
    setNotice('');

    if (!name.trim()) {
      setError('Введите название парникового газа.');
      return;
    }

    const concentrationValue = Number(concentration);
    const gwpValue = Number(gwp);

    if (
      !Number.isFinite(concentrationValue) ||
      concentrationValue <= 0
    ) {
      setError('Концентрация должна быть больше нуля.');
      return;
    }

    if (!Number.isFinite(gwpValue) || gwpValue <= 0) {
      setError('GWP100 должен быть больше нуля.');
      return;
    }

    if (IS_PAGES_DEMO) {
      setNotice(
        'Это демонстрационная версия GitHub Pages. Для публикации запустите приложение локально вместе с backend.',
      );
      return;
    }

    setSubmitting(true);

    let currentDraftId = draftId;

    try {
      if (currentDraftId === null) {
        const selectedImage =
          image ||
          await getDefaultFile(
            DEFAULT_IMAGE,
            'default-greenhouse.jpg',
            'image/jpeg',
          );

        const selectedVideo =
          video ||
          await getDefaultFile(
            DEFAULT_VIDEO,
            'default-greenhouse.mp4',
            'video/mp4',
          );

        const created = await api.createDraft({
          name: name.trim(),
          formula: formula.trim(),
          image: selectedImage,
          video: selectedVideo,
        });

        currentDraftId = created.id;
        setDraftId(created.id);
      }

      await api.publishDraft(currentDraftId, {
        short_description: description.trim(),
        concentration_ppm: concentrationValue,
        global_warming_potential_100y: gwpValue,
      });

      navigate('/');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        navigate('/auth', {
          state: { returnTo: '/add' },
        });
        return;
      }

      if (currentDraftId !== null) {
        setNotice(
          'Черновик сохранён. После исправления ошибки нажмите «Опубликовать» ещё раз.',
        );
      }

      setError(
        err instanceof Error
          ? err.message
          : 'Не удалось опубликовать запись',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="add-page">
        <header className="page-header">
          <div className="page-header-content">
            <div className="page-label">GREENHOUSE GASES</div>
            <h1>Новая заявка</h1>
          </div>
        </header>

        <div className="add-content add-content-loading">
          Проверяем сохранённый черновик...
        </div>
      </main>
    );
  }

  const draftExists = draftId !== null;

  return (
    <main className="add-page">
      <header className="page-header">
        <div className="page-header-content">
          <div className="page-label">GREENHOUSE GASES</div>
          <h1>Новая заявка</h1>
        </div>
      </header>

      <div className="add-content">
        {notice && (
          <p className="form-notice add-notice" role="status">
            {notice}
          </p>
        )}

        {error && (
          <p
            className="form-notice error-notice add-notice"
            role="alert"
          >
            {error}
          </p>
        )}

        <section className="form-section add-form-section">
          <h2>Информация о парниковом газе</h2>

          <form className="add-form" onSubmit={publish}>
            <div className="add-media-section">
              <h2>Медиафайлы</h2>

              <div className="add-media-grid">
                <div className="add-media-field">
                  <input
                    ref={imageInputRef}
                    id="image"
                    type="file"
                    accept="image/*"
                    hidden
                    disabled={draftExists || submitting}
                    onChange={(event) => {
                      setImage(event.currentTarget.files?.[0] || null);
                    }}
                  />

                  <button
                    type="button"
                    className="media-upload-card"
                    onClick={() => imageInputRef.current?.click()}
                    aria-label="Добавить фотографию"
                    disabled={draftExists || submitting}
                  >
                    <img
                      className="request-upload-media"
                      src={imagePreview}
                      alt="Предпросмотр фотографии"
                      onError={(event) => {
                        event.currentTarget.src = DEFAULT_IMAGE;
                      }}
                    />

                    <span className="media-upload-overlay">
                      <span className="media-upload-plus">+</span>
                      <span>
                        {image ? 'Изменить фото' : 'Добавить фото'}
                      </span>
                    </span>
                  </button>
                </div>

                <div className="add-media-field">
                  <input
                    ref={videoInputRef}
                    id="video"
                    type="file"
                    accept="video/*"
                    hidden
                    disabled={draftExists || submitting}
                    onChange={(event) => {
                      setVideo(event.currentTarget.files?.[0] || null);
                    }}
                  />

                  <button
                    type="button"
                    className="media-upload-card"
                    onClick={() => videoInputRef.current?.click()}
                    aria-label="Добавить видео"
                    disabled={draftExists || submitting}
                  >
                    <video
                      className="request-upload-media"
                      src={videoPreview}
                      autoPlay
                      muted
                      loop
                      playsInline
                      onError={(event) => {
                        event.currentTarget.src = DEFAULT_VIDEO;
                      }}
                    />

                    <span className="media-upload-overlay">
                      <span className="media-upload-plus">+</span>
                      <span>
                        {video ? 'Изменить видео' : 'Добавить видео'}
                      </span>
                    </span>
                  </button>
                </div>
              </div>

              <p className="add-caption">
                Выберите фото и видео или оставьте файлы по умолчанию.
              </p>
            </div>

            <div className="add-field">
              <label className="field-label" htmlFor="name">
                Название парникового газа
              </label>

              <input
                id="name"
                className="field-input"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Например, Углекислый газ"
                maxLength={255}
                required
                disabled={draftExists || submitting}
              />
            </div>

            <div className="add-field">
              <label className="field-label" htmlFor="formula">
                Химическая формула
              </label>

              <input
                id="formula"
                className="field-input"
                value={formula}
                onChange={(event) => setFormula(event.target.value)}
                placeholder="Например, CO₂"
                maxLength={50}
                disabled={draftExists || submitting}
              />
            </div>

            <div className="add-field add-field-description">
              <label
                className="field-label"
                htmlFor="short_description"
              >
                Краткое описание
              </label>

              <textarea
                id="short_description"
                className="field-input field-textarea"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Опишите происхождение и влияние газа"
                disabled={submitting}
              />
            </div>

            <div className="add-field">
              <label className="field-label" htmlFor="concentration">
                Концентрация, ppm
              </label>

              <input
                id="concentration"
                className="field-input"
                type="number"
                min="0.000001"
                step="any"
                value={concentration}
                onChange={(event) =>
                  setConcentration(event.target.value)
                }
                required
                disabled={submitting}
              />
            </div>

            <div className="add-field">
              <label className="field-label" htmlFor="gwp">
                Потенциал глобального потепления GWP100
              </label>

              <input
                id="gwp"
                className="field-input"
                type="number"
                min="0.000001"
                step="any"
                value={gwp}
                onChange={(event) => setGwp(event.target.value)}
                required
                disabled={submitting}
              />
            </div>

            <p className="add-caption add-field-description">
              Изменение температуры рассчитывается с учётом
              концентрации и GWP100.
            </p>

            <button
              type="submit"
              className="primary-button add-publish-button"
              disabled={submitting}
            >
              {submitting ? 'Публикуем...' : 'Опубликовать'}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
