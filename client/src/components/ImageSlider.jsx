import React, { useState, useEffect } from 'react'
import '../componentStyles/ImageSlider.css'

const images = [
  "images/black-friday.jpeg",
  "./images/cloth.jpeg",
  "images/shoes.jpg",
  "images/watch.jpeg"
]

function ImageSlider() {
  const [currentIndex, setCurrentIndex] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 5000)
    return () => clearInterval(interval);
  })
  return (
    <div className='image-slider-container'>
      <div className='slider-images' style={{ transform: `translateX(-${currentIndex * 100}%)` }}>
        {images.map((image, index) => (
          <div className='slider-item' key={index}>
            <img src={image} alt={`Slide ${index + 1}`} />
          </div>
        ))}
      </div>

      <div className="slider-dots">
        {images.map((_, index) => (
          <span className={`dot ${index === currentIndex ? 'active' : ''}`} onClick={() => setCurrentIndex(index)} key={index}></span>
        )) }
      </div>
    </div>
  )
}

export default ImageSlider
