import React from 'react';
import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

/**
 * Displays star icons for a rating (0–5).
 * @param {number} rating - numeric rating
 * @param {number} size   - icon size in px (default 16)
 * @param {function} onChange - if provided, stars become interactive (click to rate)
 */
const StarRating = ({ rating = 0, size = 16, onChange }) => {
  const stars = [1, 2, 3, 4, 5];

  return (
    <span style={{ display: 'inline-flex', gap: 2 }}>
      {stars.map((star) => {
        const full = rating >= star;
        const half = !full && rating >= star - 0.5;
        const Icon = full ? FaStar : half ? FaStarHalfAlt : FaRegStar;
        const color = full || half ? '#f59e0b' : '#d1d5db';

        return (
          <Icon
            key={star}
            size={size}
            color={color}
            style={onChange ? { cursor: 'pointer' } : {}}
            onClick={() => onChange && onChange(star)}
          />
        );
      })}
    </span>
  );
};

export default StarRating;
