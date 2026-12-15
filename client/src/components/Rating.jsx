import React, { useState } from 'react'
import '../componentStyles/Rating.css'

function Rating({value, onRatingChange, disable}) {
  const [hoveredRating, setHoveredRating] = useState(0);
  const [selectedRating, setSelectedRating] = useState(value || 0);

  // Handle star hover
  const handleMouseEnter = (rating) => {
    if (!disable) {
      setHoveredRating(rating);
    }
  };

  // Mouse leave
  const handleMouseLeave = () => {
    if (!disable) {
      setHoveredRating(0);
    }
  };

  // handle click
  const handleClick = (rating) => {
    if (!disable) {
      setSelectedRating(rating);
      if (onRatingChange){
        onRatingChange(rating);
      }
    }
  }

  // Function to generate stars based on selected rating
  const generateStars = () => {
    const stars = [];
    for (let i=1; i<=5; i++) {
      const isFilled = i <= (hoveredRating || selectedRating)
      stars.push(
        <span
          key={i}
          className={`star ${isFilled ? 'filled' : 'empty'}`}
          onMouseEnter={() => handleMouseEnter(i)}
          onMouseLeave={handleMouseLeave}
          onClick={() => handleClick(i)}
          style={{ pointerEvents: disable ? 'none' : 'auto' }}
        > ★
        </span>
      )
    }
    return stars
  }
  return (
    <div className="rating">
      {generateStars()}
    </div>
  )
}

export default Rating
