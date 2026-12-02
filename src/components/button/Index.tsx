import { CSSProperties, MouseEventHandler, ReactNode } from "react";
import { HiArrowSmallRight } from "react-icons/hi2";
import { Link } from "react-router-dom";

interface ButtonProps {
  className?: string;
  children: ReactNode;
  to?: string;
  buttonType?: "button" | "submit" | "reset";
  disabled?: boolean;
  type: "primary" | "secondary";
  onClick?: MouseEventHandler<HTMLElement>;
  accentColor?: string;
  style?: CSSProperties;
}

function Button({
  className,
  to,
  type,
  buttonType,
  disabled = false,
  children,
  accentColor,
  style: inlineStyle,
  ...props
}: ButtonProps) {
  const base =
    "px-3.5 py-3.5 md:px-4 md:py-3 text-body-5 text-center font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed duration-500 rounded-lg overflow-hidden relative md:pl-12 pl-11 group md:before:w-8 md:before:h-8 before:w-[30px] before:h-8 before:rounded-lg before:absolute before:top-1/2 before:left-1.5 before:z-0 before:-translate-y-1/2 hover:before:w-[calc(100%-12px)] before:transition-[width] before:duration-700 " +
    (className ?? "");

  const style =
    type === "primary"
      ? base +
        " bg-[#262626] text-white before:bg-[var(--button-accent,#686868)] py-[16px] md:py-[14px]"
      : base +
        " bg-white text-[#3D3D3D] hover:text-white before:bg-[var(--button-accent,#00AD66)]";

  const buttonStyle = {
    ...inlineStyle,
    ...(accentColor
      ? ({ "--button-accent": accentColor } as CSSProperties)
      : {}),
  };

  const content = (
    <>
      <HiArrowSmallRight className="text-white -rotate-45 text-[14px] md:text-[17px] absolute top-1/2 -translate-y-1/2 left-3.5 z-[1]" />
      <span className="relative z-[1]">{children}</span>
    </>
  );

  if (to) {
    const isExternal = /^https?:\/\//.test(to);

    if (isExternal) {
      return (
        <a
          href={to}
          className={style}
          style={buttonStyle}
          target="_blank"
          rel="noreferrer"
          {...props}
        >
          {content}
        </a>
      );
    }

    return (
      <Link to={to} className={style} style={buttonStyle} {...props}>
        {content}
      </Link>
    );
  }

  return (
    <button
      className={style}
      style={buttonStyle}
      disabled={disabled}
      {...props}
      type={buttonType ?? "button"}
    >
      {content}
    </button>
  );
}

export default Button;
