import { useEffect, useState, useCallback, useRef } from 'react';

export function useToast() {
  const [toast, setToast] = useState({ msg: '', type: '', show: false });
  const timerRef = useRef(null);

  const showToast = useCallback((msg, type = '') => {
    setToast({ msg, type, show: true });
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setToast((t) => ({ ...t, show: false })), 2800);
  }, []);

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  return { toast, showToast };
}

export default function Toast({ toast }) {
  const cls = 'toast' + (toast.show ? ' show' : '') + (toast.type ? ' ' + toast.type : '');
  return <div className={cls}>{toast.msg}</div>;
}
