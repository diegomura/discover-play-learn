import classNames from 'classnames';

import Text from '%/components/text';

const Char = ({ codes, hovered, CodeComponent, onClick, onHover, onBlur }) => {
  return (
    <Text
      key={codes.join()}
      as="span"
      className={classNames(
        'cursor-pointer transition-colors',
        hovered ? 'bg-blue-soft text-blue' : 'bg-transparent'
      )}
      onClick={onClick}
      onMouseEnter={onHover}
      onMouseLeave={onBlur}
    >
      {codes.map((code, i) => (
        <CodeComponent key={code} index={i} of={codes.length} value={code} />
      ))}
    </Text>
  );
};

const Codes = ({
  title,
  encoding,
  hovered,
  CodeComponent,
  className,
  onClick,
  onHover,
  onBlur,
}) => {
  let offset = 0;

  return (
    <div className={classNames('flex min-h-0 flex-col p-5', className)}>
      <Text className="label mb-3 text-blue">[ {title} ]</Text>

      <Text className="overflow-y-auto break-words font-mono text-sm leading-7">
        {encoding.map((codes, i) => {
          if (codes.length === 4) offset += 1;

          // Hack around selecting emojis
          const index = i + offset;

          return (
            <Char
              key={codes.join()}
              codes={codes}
              hovered={hovered === index}
              CodeComponent={CodeComponent}
              onClick={() => onClick?.(index)}
              onHover={() => onHover?.(index)}
              onBlur={() => onBlur?.(index)}
            />
          );
        })}
      </Text>
    </div>
  );
};

export default Codes;
