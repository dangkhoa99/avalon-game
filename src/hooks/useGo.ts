import { type NavigateOptions, useNavigate } from 'react-router-dom';

export const useGo = (): ((opts: { to: string; options?: NavigateOptions }) => void) => {
  const navigate = useNavigate();

  return (opts) => {
    Promise.resolve(navigate(opts.to, opts.options)).catch(reportError);
  };
};
