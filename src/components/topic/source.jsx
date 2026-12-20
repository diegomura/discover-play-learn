import Link from '../link';

const Source = ({ title, author, link, type = 'link' }) => (
  <li className="border-b border-line py-3 first:pt-0">
    <Link to={link} className="group block">
      <span className="label mb-1 block">[ {type} ]</span>
      <span className="text-blue underline decoration-blue-mid underline-offset-2 group-hover:decoration-blue">
        {title}
      </span>{' '}
      <span className="text-muted">by {author}</span>
    </Link>
  </li>
);

export default Source;
