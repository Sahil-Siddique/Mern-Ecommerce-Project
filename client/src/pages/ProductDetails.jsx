import React, {useEffect, useState} from 'react'
import '../pageStyles/ProductDetails.css'
import Navbar from '../components/Navbar.jsx'
import PageTitle from '../components/PageTitle.jsx'
import Footer from '../components/Footer.jsx'
import Rating from '../components/Rating.jsx'
import {useDispatch, useSelector} from 'react-redux'
import { useParams } from 'react-router-dom'
import { createReview, getProductDeatails, removeErrors, removeSuccess} from '../features/products/productSlice.js'
import { toast } from 'react-toastify';
import Loader from '../components/Loader.jsx'
import { addItemToCart, removeMessage, removeErrors as removeCartErrors} from '../features/cart/cartSlice.js'

function ProductDetails() {
  const {loading, error, product, reviewSuccess, reviewLoading} = useSelector((state)=>state.product);
  const {loading: cartLoading, error: cartError, success, message}= useSelector((state)=>state.cart);
  const [userRating, setUserRating] = useState(0);
  const [comment, setComment] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(null);
  const dispatch = useDispatch()
  const {id} = useParams()

  useEffect(() => {
    if(id){
    dispatch(getProductDeatails(id));
    }
    return () => {
      dispatch(removeErrors())
    }
  }, [dispatch, id]);

  useEffect(() => {
    if(error){
      toast.error(error.message, {position: "top-center", autoClose: 3000});
      dispatch(removeErrors())
    }
    if(cartError){
      toast.error(cartError.message, {position: "top-center", autoClose: 3000});
      dispatch(removeCartErrors())
    }
  },[error, cartError, dispatch])

  useEffect(() => {
    if(success){
      toast.success(message, {position: "top-center", autoClose: 3000});
      dispatch(removeMessage())
    }
  },[dispatch, success, message]) 

  const handleRatingChange = (newRating) => {
    setUserRating(newRating)
  }
  const decreaseQuantity = () => {
    if(quantity > 1){
      setQuantity(quantity - 1)
    }
    else{
      toast.error("Quantity cannot be less than 1", {position: "top-center", autoClose: 3000});
    }
  }

  const increaseQuantity = () => {
    if(quantity < product.stock){
      setQuantity(prev => prev + 1)
    }
    else{
      toast.error("Cannot exceed available stock", {position: "top-center", autoClose: 3000});
    }
  } 

  const addToCart = () => {
    dispatch(addItemToCart({id, quantity}))
  }

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if(!userRating){
      toast.error("Please select a rating", {position: "top-center", autoClose: 3000});
      return;
    }
    dispatch( createReview({rating: userRating, comment, productId: id}) )
  }

  useEffect(()=>{
    if(reviewSuccess){
      toast.success("Review Submitted Succesfully", {position: "top-center", autoClose: 3000});
      setUserRating(0);
      setComment('');
      dispatch(removeSuccess())
      dispatch(getProductDeatails(id))
    }
  },[reviewSuccess, id, dispatch])
  
  if(loading){
    return(
      <>
      <Navbar/>
      <Loader />
      <Footer />
      </>
    )
  } 
  if(error || !product){
    return(
      <>
      <Navbar/>
      <h1>Product not found</h1>
      <Footer />
      </>
    )
  }

  return (
    <>
      <PageTitle title={`${product.name} - Details`}/>
      <Navbar />
      <div className="product-details-container">
        <div className="product-detail-container">
          <div className="product-image-container">
            <img src={selectedImage ? selectedImage : product.image[0].url} alt={product.name} className='product-detail-image' />
            {product.image.length>1 && (<div className="product-thumbnails">
            {product.image.map((img, index)=>(<img src={img.url} alt={`Thumbnail ${index +1}`} className='thumbnail-image' key={index} onClick={() => setSelectedImage(img.url)}/>))}
            </div>)}
          </div>
          <div className="product-info">
            <h2>Product Name</h2>
            <p className="product-description">{product.description}</p>
            <p className="product-price">Price: {product.price}/-</p>
            <div className="product-rating">
              <Rating value={product.ratings} disable={true}/>
              <span className="productCardSpan">({product.numOfReviews} {product.numOfReviews > 1 ? 'Reveiws' : 'Reveiw'}) </span>
            </div>

            <div className="stock-status">
              <span className={product.stock > 0 ? 'in-stock' : 'out-of-stock'}>
                {product.stock > 0 ? `In Stock(${product.stock} available)`: 'Out of Stock'}
              </span>
            </div>

            {(product.stock > 0) && (<>
              <div className="quantity-controls">
                <span className="quantity-label">Quantity:</span>
                <button className="quantity-button" onClick={decreaseQuantity} >-</button>
                <input type="text" value={quantity} className="quantity-value" readOnly/>
                <button className="quantity-button" onClick={increaseQuantity} >+</button>
              </div>

              <button className="add-to-cart-btn" onClick={addToCart} disabled={cartLoading} >{cartLoading ? "Adding..." : "Add to Cart"}</button>
               
            </>)}

            <form className="review-form" onSubmit={handleReviewSubmit}>
              <h3>Write a Review</h3>
              <Rating value={0} onRatingChange={handleRatingChange} disable={false}/>
              <textarea className="review-input" placeholder="Write your review here" value={comment} onChange={(e) => setComment(e.target.value)} required></textarea>
              <button className="submit-review-btn" disabled={reviewLoading}>{reviewLoading ? 'Submitting' : 'Submit Review'}</button>
            </form>

          </div>
        </div>
      </div>

      <div className="reviews-container">
        <h3>Customer Reviews</h3>
        {product.reviews && product.reviews.length > 0 
        ? (<div className="review-section">            
            {product.reviews.map((review, index) => (
              <div className="review-item" key={index}>
              <div className="review-header">
                <Rating value={review.rating} disable={true}/>
              </div>
              <p className="review-comment">{review.comment}</p>
              <p className="review-name">By: {review.name}</p>
            </div>
            ))}
          </div>) 
        : (<p className='no-reviews'>No reviews yet. Be the first to review this product</p>)
        }
      </div>
      <Footer />
    </>
  )
}

export default ProductDetails