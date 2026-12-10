import React from 'react';
import { Link } from 'react-router-dom';

export default function EmptyState({ icon = 'bi-inbox', title, text, action }) {
  return (
    <div className="lm-empty">
      <i className={`bi ${icon}`} />
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {action && (
        <Link to={action.to} className="btn lm-btn lm-btn-primary">
          {action.label}
        </Link>
      )}
    </div>
  );
}
