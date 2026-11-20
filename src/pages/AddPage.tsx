
import {
  useEffect,
  useState,
  type FormEvent,
} from 'react';

import { useNavigate } from 'react-router-dom';

import {
  ApiError,
  api,
  type DraftResponse,
} from '../api/client';

const DEFAULT_IMAGE = '/media/default-greenhouse.jpg';
const DEFAULT_VIDEO = '/media/default-greenhouse.mp4';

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

  const [step, setStep] = useState<1 | 2>(1);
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

  const [result, setResult] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function restoreDraft() {
      try {
        const draft: DraftResponse | null = await api.myDraft();

        if (!draft || cancelled) {
          return;
        }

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

        setStep(2);

        setNotice(
          'Найден сохранённый черновик. Продолжите заполнение.',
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

    restoreDraft();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  useEffect(() => {
    if (!image) {
      setImagePreview(DEFAULT_IMAGE);
      return;
    }

    const url = URL.createObjectURL(image);
    setImagePreview(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [image]);

  useEffect(() => {
    if (!video) {
      setVideoPreview(DEFAULT_VIDEO);
      return;
    }

    const url = URL.createObjectURL(video);
    setVideoPreview(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [video]);

  const calculate = (value: string) => {
    const concentrationValue = Number(value);

    if (!value || !Number.isFinite(concentrationValue)) {
      setResult(null);
      return;
    }

    if (concentrationValue <= 0) {
      setResult(0);
      return;
    }

    setResult(
      Number(
        (3 * Math.log2(concentrationValue / 280)).toFixed(1),
      ),
    );
  };

  const createDraft = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setError('');
    setNotice('');

    if (!name.trim()) {
      setError('Введите название парникового газа.');
      return;
    }

    setSubmitting(true);

    try {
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

      setDraftId(created.id);

      setImagePreview(created.image_url || DEFAULT_IMAGE);
      setVideoPreview(created.video_url || DEFAULT_VIDEO);

      setStep(2);

      setNotice(
        'Черновик сохранён. Заполните характеристики.',
      );
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        navigate('/auth', {
          state: { returnTo: '/add' },
        });

        return;
      }

      setError(
        err instanceof Error
          ? err.message
          : 'Не удалось создать черновик',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const publish = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setError('');
    setNotice('');

    if (draftId === null) {
      setError(
        'Черновик не найден. Вернитесь к первому шагу.',
      );
      return;
    }

    const concentrationValue = Number(concentration);
    const gwpValue = Number(gwp);

    if (
      !Number.isFinite(concentrationValue) ||
      concentrationValue <= 0
    ) {
      setError(
        'Концентрация должна быть больше нуля.',
      );
      return;
    }

    if (
      !Number.isFinite(gwpValue) ||
      gwpValue < 0
    ) {
      setError(
        'GWP100 должен быть неотрицательным числом.',
      );
      return;
    }

    setSubmitting(true);

    try {
      await api.publishDraft(draftId, {
        short_description: description.trim(),
        concentration_ppm: concentrationValue,
        global_warming_potential_100y: gwpValue,
      });

      setNotice('Парниковый газ успешно опубликован!');

      navigate('/');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        navigate('/auth', {
          state: { returnTo: '/add' },
        });

        return;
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
      <main className="add-content">
        <p>Проверяем сохранённый черновик...</p>
      </main>
    );
  }

  return (
    <>
      <header className="page-header">
        <div className="page-header-content">
          <div className="page-label">
            GREENHOUSE GASES
          </div>

          <h1>Новая заявка</h1>
        </div>

        <div className="status-badge">
          {step === 1 ? 'шаг 1 из 2' : 'шаг 2 из 2'}
        </div>
      </header>

      <main className="add-content">
        {notice && (
          <p className="form-notice" role="status">
            {notice}
          </p>
        )}

        {error && (
          <p className="form-notice error-notice" role="alert">
            {error}
          </p>
        )}

        {step === 1 && (
          <section className="form-section">
            <h2>Основная информация</h2>

            <form onSubmit={createDraft}>
              <label
                className="field-label"
                htmlFor="name"
              >
                Название парникового газа
              </label>

              <input
                id="name"
                className="field-input"
                value={name}
                onChange={(event) =>
                  setName(event.target.value)
                }
                placeholder="Например, Углекислый газ"
                maxLength={255}
                required
              />

              <label
                className="field-label"
                htmlFor="formula"
              >
                Химическая формула
              </label>

              <input
                id="formula"
                className="field-input"
                value={formula}
                onChange={(event) =>
                  setFormula(event.target.value)
                }
                placeholder="Например, CO₂"
                maxLength={50}
              />

              <h2>Медиафайлы</h2>

              <label
                className="field-label"
                htmlFor="image"
              >
                Фотография
              </label>

              <img
                className="request-upload-media"
                src={imagePreview}
                alt="Предпросмотр фотографии"
                onError={(event) => {
                  event.currentTarget.src = DEFAULT_IMAGE;
                }}
              />

              <input
                id="image"
                className="field-input"
                type="file"
                accept="image/*"
                onChange={(event) => {
                  setImage(
                    event.currentTarget.files?.[0] || null,
                  );
                }}
              />

              <label
                className="field-label"
                htmlFor="video"
              >
                Видео
              </label>

              <video
                className="request-upload-media"
                src={videoPreview}
                autoPlay
                muted
                loop
                playsInline
                controls
                onError={(event) => {
                  event.currentTarget.src = DEFAULT_VIDEO;
                }}
              />

              <input
                id="video"
                className="field-input"
                type="file"
                accept="video/*"
                onChange={(event) => {
                  setVideo(
                    event.currentTarget.files?.[0] || null,
                  );
                }}
              />

              <p className="draft-caption">
                Если не выбрать собственные медиафайлы,
                будут использованы изображения и видео по умолчанию.
              </p>

              <button
                type="submit"
                className="primary-button"
                disabled={submitting}
              >
                {submitting
                  ? 'Сохраняем...'
                  : 'Далее'}
              </button>
            </form>
          </section>
        )}

        {step === 2 && (
          <section className="form-section">
            <h2>Характеристики газа</h2>

            <p className="draft-caption">
              Черновик №{draftId} сохранён.
              Заполните оставшиеся данные.
            </p>

            <form onSubmit={publish}>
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
                onChange={(event) =>
                  setDescription(event.target.value)
                }
                placeholder="Опишите происхождение и влияние газа"
              />

              <label
                className="field-label"
                htmlFor="concentration"
              >
                Концентрация, ppm
              </label>

              <input
                id="concentration"
                className="field-input"
                type="number"
                min="0.000001"
                step="any"
                value={concentration}
                onChange={(event) => {
                  setConcentration(event.target.value);
                  calculate(event.target.value);
                }}
                required
              />

              <label
                className="field-label"
                htmlFor="gwp"
              >
                Потенциал глобального потепления GWP100
              </label>

              <input
                id="gwp"
                className="field-input"
                type="number"
                min="0"
                step="any"
                value={gwp}
                onChange={(event) =>
                  setGwp(event.target.value)
                }
                required
              />

              <div className="result-card">
                <span className="result-label">
                  РАСЧЁТ ИЗМЕНЕНИЯ ТЕМПЕРАТУРЫ
                </span>

                <strong>
                  {result === null
                    ? '—'
                    : `${result > 0 ? '+' : ''}${result.toFixed(1)} °C`}
                </strong>

                <p>
                  ΔT = 3 × log₂(C / 280), где C —
                  концентрация в ppm.
                </p>
              </div>

              <button
                type="submit"
                className="primary-button"
                disabled={submitting}
              >
                {submitting
                  ? 'Публикуем...'
                  : 'Опубликовать'}
              </button>

              <button
                type="button"
                className="auth-switch"
                onClick={() => {
                  setStep(1);
                  setError('');
                  setNotice('');
                }}
              >
                Вернуться к первому шагу
              </button>
            </form>
          </section>
        )}
      </main>
    </>
  );
}
