import type { GreenhouseGas } from '../types/greenhouse';
import { toMediaUrl } from '../shared/api/http';

interface Props {
  gas: GreenhouseGas;
  onOpen?: (gas: GreenhouseGas) => void;
  canDelete?: boolean;
  onDelete?: () => void;
  deleting?: boolean;
}

export function GasCard({
  gas,
  onOpen,
  canDelete = false,
  onDelete,
  deleting = false,
}: Props) {
  return (
    <>
      <button
        type="button"
        className="prediction-card"
        onClick={() => onOpen?.(gas)}
        aria-label={`Открыть ${gas.name} в ленте`}
      >
        <div className="prediction-image-wrapper">
          <img
            className="prediction-image"
            src={toMediaUrl(gas.image_url)}
            alt={gas.name}
            onError={(event) => {
              event.currentTarget.src =
                '/media/default-greenhouse.jpg';
            }}
          />
        </div>

        <div className="prediction-card-content">
          <h3>{gas.name}</h3>

          <div className="prediction-formula">
            {gas.formula}
          </div>

          <div className="prediction-concentration">
            {gas.concentration_ppm} ppm
          </div>

          <div className="prediction-gwp">
            GWP100: {gas.global_warming_potential_100y}
          </div>

          <div className="prediction-likes">
            <span className="like-icon">♥</span>
            <span>{gas.likes_count}</span>
          </div>
        </div>
      </button>

      {canDelete && (
        <button
          type="button"
          className="delete-card-button"
          onClick={onDelete}
          disabled={deleting}
          aria-label={`Удалить ${gas.name}`}
        >
          {deleting ? 'Удаляем...' : 'Удалить'}
        </button>
      )}
    </>
  );
}