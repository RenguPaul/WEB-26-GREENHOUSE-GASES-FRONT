import { Spinner } from 'react-bootstrap';
export function BusyOverlay({ show }: { show: boolean }) {
  if (!show) return null;
  return <div className="busy-overlay" role="status" aria-live="polite"><Spinner animation="border" variant="light" /><span>Выполняется запрос…</span></div>;
}
