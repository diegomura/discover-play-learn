import { Link as RouterLink } from 'react-router-dom';

const Link = ({ to, ...props }) => {
  if (to.startsWith('http')) {
    return <a href={to} target="_blank" rel="noreferrer" {...props} />;
  }

  return <RouterLink to={to} {...props} />;
};

export default Link;
