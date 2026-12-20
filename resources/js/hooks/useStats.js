import { useState, useEffect } from 'react';
import api from '../api/client';

export function useStats() {
  const [stats, setStats] = useState({ available: 0, sold: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/listings').then(res => {
      const available = res.data.filter(l => l.status === 'available').length;
      const sold = res.data.filter(l => l.status === 'sold').length;
      setStats({ available, sold });
      setLoading(false);
    });
  }, []);

  return { stats, loading };
}
