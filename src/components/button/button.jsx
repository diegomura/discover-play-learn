import classNames from 'classnames';

function Button({ children, className, variant = 'outline', ...props }) {
  return (
    <button
      type="button"
      className={classNames(
        'h-9 border px-4 font-mono text-xs uppercase tracking-wider transition-[color,background-color,transform] duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-35',
        variant === 'solid'
          ? 'border-blue bg-blue text-paper hover:border-ink hover:bg-ink'
          : 'border-line bg-paper text-ink hover:border-blue hover:text-blue',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
