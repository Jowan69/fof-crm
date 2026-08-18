import { useEffect, useState } from 'react';

export interface Route {
  page: string;
  id?: string;
}

function parseHash(): Route {
  const hash = window.location.hash.replace(/^#\/?/, '');
  const [page, id] = hash.split('/');
  return { page: page || 'overview', id };
}

export function useHashRoute(): [Route, (page: string, id?: string) => void] {
  const [route, setRoute] = useState<Route>(parseHash());

  useEffect(() => {
    const onChange = () => setRoute(parseHash());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  const navigate = (page: string, id?: string) => {
    window.location.hash = id ? `/${page}/${id}` : `/${page}`;
  };

  return [route, navigate];
}
