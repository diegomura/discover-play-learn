import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import classNames from 'classnames';

import topics, { figLabel } from '%/topics';
import useTheme from '%/hooks/use-theme';

import Button from '../button';
import Drawer from '../drawer';
import Link from '../link';
import Source from './source';

const Topic = ({
  title,
  theme = 'light',
  sources = [],
  documentation,
  children,
}) => {
  const { pathname } = useLocation();
  const [drawer, setDrawer] = useState(null);

  useTheme(theme);

  const index = topics.findIndex(topic => topic.path === pathname);
  const close = () => setDrawer(null);

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line px-5">
        <Link
          to="/"
          className="hidden font-mono text-sm uppercase tracking-wider text-blue hover:text-ink sm:block"
        >
          Discover, Play, Learn
        </Link>
        <span className="label hidden sm:block">/</span>
        <span className="label text-blue">{figLabel(index)}</span>
        <h1 className="truncate font-mono text-sm uppercase tracking-wider">
          {title}
        </h1>

        <div className="flex-1" />

        <Button onClick={() => setDrawer('index')}>Index</Button>
        <Button onClick={() => setDrawer('notes')}>
          {documentation ? 'Notes' : 'Sources'}
        </Button>
      </header>

      <div className="relative flex min-h-0 flex-1 flex-col">{children}</div>

      <Drawer
        side="left"
        title="Index"
        open={drawer === 'index'}
        onClose={close}
      >
        <ol>
          <li>
            <Link
              to="/"
              className="block border-b border-line pb-3 font-mono text-sm uppercase hover:text-blue"
            >
              Contents
            </Link>
          </li>
          {topics.map((topic, i) => (
            <li key={topic.path}>
              <Link
                to={topic.path}
                onClick={close}
                className={classNames(
                  'flex items-baseline gap-3 border-b border-line py-3 font-mono text-sm uppercase hover:text-blue',
                  i === index && 'text-blue'
                )}
              >
                <span className="label">{figLabel(i)}</span>
                {topic.title}
              </Link>
            </li>
          ))}
        </ol>
      </Drawer>

      <Drawer
        side="right"
        wide={!!documentation}
        title={documentation ? 'Notes' : 'Sources'}
        open={drawer === 'notes'}
        onClose={close}
      >
        {documentation && (
          <div className="markdown mb-10">
            <documentation.ReactComponent />
          </div>
        )}

        {documentation && <h3 className="label mb-4 text-blue">Sources</h3>}
        <ul>
          {sources.map(source => (
            <Source key={source.link} {...source} />
          ))}
        </ul>
      </Drawer>
    </div>
  );
};

export default Topic;
