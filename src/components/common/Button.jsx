import React from 'react';
import { Link } from 'react-router-dom';
import './Button.css';

const Button = ({
  children,
  variant = 'primary',
  onClick,
  type = 'button',
  disabled,
  className = '',
  to,
  href,
}) => {
  const classes = `btn btn-${variant} ${className}`.trim();

  if (to) {
    return (
      <Link
        to={to}
        onClick={onClick}
        className={classes}
        aria-disabled={disabled ? 'true' : undefined}
        onKeyDown={disabled ? (event) => event.preventDefault() : undefined}
        onMouseDown={disabled ? (event) => event.preventDefault() : undefined}
        tabIndex={disabled ? -1 : undefined}
      >
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        onClick={disabled ? (event) => event.preventDefault() : onClick}
        className={classes}
        aria-disabled={disabled ? 'true' : undefined}
        tabIndex={disabled ? -1 : undefined}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={classes}
    >
      {children}
    </button>
  );
};

export default Button;
