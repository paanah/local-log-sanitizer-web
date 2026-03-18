import React from 'react';
import { Confidence } from '../types';

interface Props {
  confidence: Confidence;
}

export const ConfidenceBadge: React.FC<Props> = ({ confidence }) => {
  return (
    <span className={`confidence-badge conf-${confidence.toLowerCase()}`}>
      {confidence}
    </span>
  );
};
