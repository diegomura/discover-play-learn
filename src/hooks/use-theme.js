import { useEffect } from 'react';

const useTheme = theme => {
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
};

export default useTheme;
