import { useEffect, useState } from 'react';

const noticeDuration = 3000;

export default function BackendResponseToast() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let timer;
    const showNotice = () => {
      setVisible(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setVisible(false), noticeDuration);
    };

    window.addEventListener('fraudguard:api-data-received', showNotice);
    return () => {
      window.removeEventListener('fraudguard:api-data-received', showNotice);
      window.clearTimeout(timer);
    };
  }, []);

  if (!visible) return null;

  return <div className="backend-response-toast" role="status" aria-live="polite">
    <span className="backend-response-toast-icon" aria-hidden="true">✓</span>
    Data received from backend.
  </div>;
}
