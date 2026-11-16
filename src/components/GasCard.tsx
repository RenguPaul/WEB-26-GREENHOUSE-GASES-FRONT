import type { GreenhouseGas } from '../types/greenhouse';

interface Props {
  gas: GreenhouseGas;
  onOpen?: (gas: GreenhouseGas) => void;
}

export function GasCard({ gas, onOpen }: Props) {
  return (
    <button
      type="button"
      className="prediction-card"
      onClick={() => onOpen?.(gas)}
      aria-label={`Открыть ${gas.name} в ленте`}
    >
      <div className="prediction-image-wrapper">
        <img
          className="prediction-image"
          src={gas.image_url || '/media/default-greenhouse.jpg'}
          alt={gas.name}
          onError={(event) => { event.currentTarget.src = '/media/default-greenhouse.jpg'; }}
        />
      </div>
      <div className="prediction-card-content">
        <h3>{gas.name}</h3>
        <div className="prediction-formula">{gas.formula}</div>
        <div className="prediction-concentration">{gas.concentration_ppm} ppm</div>
        <div className="prediction-gwp">GWP100: {gas.global_warming_potential_100y}</div>
        <div className="prediction-likes">
          <span className="like-icon">♥</span>
          <span>{gas.likes_count}</span>
        </div>
      </div>
    </button>
  );
}
