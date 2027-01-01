import { useLocation, useNavigate } from 'react-router-dom';

/** Goes back in history; a page opened directly goes to its parent instead. */
export const useBack = (opts: { to: string }): (() => void) => {
  const navigate = useNavigate();
  const location = useLocation();

  return () => {
    const move = location.key === 'default' ? navigate(opts.to, { replace: true }) : navigate(-1);
    Promise.resolve(move).catch(reportError);
  };
};
