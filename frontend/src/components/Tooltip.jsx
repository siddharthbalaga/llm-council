import { useState } from 'react';
import './Tooltip.css';

export default function Tooltip({ content, children, position = 'top' }) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="tooltip-wrapper">
      <div
        className="tooltip-trigger"
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        onClick={() => setIsVisible(!isVisible)}
      >
        {children}
      </div>
      {isVisible && (
        <div className={`tooltip-content ${position}`}>
          {content}
          <div className="tooltip-arrow" />
        </div>
      )}
    </div>
  );
}

export function HelpIcon({ tooltip, position = 'top' }) {
  return (
    <Tooltip content={tooltip} position={position}>
      <span className="help-icon">?</span>
    </Tooltip>
  );
}

