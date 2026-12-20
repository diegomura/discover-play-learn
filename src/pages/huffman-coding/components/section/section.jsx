import classNames from 'classnames';

import Text from '%/components/text';

function Section({ title, className, children }) {
  return (
    <div className={classNames('flex min-h-0 flex-col p-4', className)}>
      <Text className="label mb-2 text-blue">[ {title} ]</Text>

      <div className="min-h-0 flex-1 overflow-auto">{children}</div>
    </div>
  );
}

export default Section;
