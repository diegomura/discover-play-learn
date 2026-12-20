/* eslint-disable react/no-unescaped-entities */

import classNames from 'classnames';

import Link from '%/components/link';
import topics, { figLabel } from '%/topics';
import useTheme from '%/hooks/use-theme';

const Entry = ({ topic, index }) => {
  const { Figure } = topic;
  const isLast = index === topics.length - 1;

  return (
    <li
      className={classNames(
        index < 2 ? 'lg:col-span-3' : 'lg:col-span-2',
        isLast && 'md:col-span-2 lg:col-span-2'
      )}
    >
      <Link to={topic.path} className="group block h-full">
        <div className="grid-paper relative flex aspect-[4/3] items-center justify-center border border-line px-10 py-6 transition-[border-color,transform] duration-200 group-hover:-translate-y-0.5 group-hover:border-blue-mid">
          <span className="label absolute left-2 top-3 rotate-180 [writing-mode:vertical-rl]">
            {figLabel(index)}
          </span>
          <Figure />
        </div>

        <div className="mt-4 flex items-baseline gap-3">
          <span className="label text-blue">
            {String(index + 1).padStart(2, '0')}
          </span>
          <h2 className="font-mono text-base uppercase tracking-wide underline decoration-transparent underline-offset-4 transition-colors group-hover:text-blue group-hover:decoration-blue">
            {topic.title}
          </h2>
        </div>
        <p className="mt-1 max-w-prose pl-8 text-muted">{topic.blurb}</p>
      </Link>
    </li>
  );
};

const Home = () => {
  useTheme('light');

  return (
    <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <header>
        <div className="flex items-baseline justify-between border-b border-blue pb-2">
          <span className="label">A personal playground</span>
          <span className="label">{topics.length} topics</span>
        </div>

        <h1 className="my-6 whitespace-nowrap font-mono text-[clamp(1.5rem,6.4vw,5.25rem)] font-medium uppercase leading-none tracking-[-0.03em] text-blue sm:my-8">
          Discover, play, learn
        </h1>

        <div className="grid gap-4 leading-relaxed md:grid-cols-2 md:gap-10">
          <p>
            A personal (yet public) playground for exploring the topics I've
            been reading about and having some fun with them, as well as a place
            to keep references and the odd accompanying note.
          </p>
          <p className="text-muted">
            Don't expect anything here to make sense together. Topics may not be
            related to each other, or even to Computer Science. There's no plan,
            and I might abandon it after a few days. Who knows what the future
            holds.
          </p>
        </div>
      </header>

      <div className="mb-6 mt-14 flex items-baseline justify-between border-t border-line pt-3 sm:mt-20">
        <h2 className="label text-blue">Contents</h2>
        <span className="label">{topics.length} figures</span>
      </div>

      <ol className="grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-6">
        {topics.map((topic, i) => (
          <Entry key={topic.path} topic={topic} index={i} />
        ))}
      </ol>
    </main>
  );
};

export default Home;
