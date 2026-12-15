import React from 'react'
import '../CartStyles/Cart.css'
import PageTitle from '../components/PageTitle'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import CartItem from './CartItem'
import { useDispatch, useSelector } from 'react-redux'
import { containerClasses } from '@mui/material/Container'
import { Link, useNavigate } from 'react-router-dom'

function Cart() {
  const {cartItems} = useSelector((state) => state.cart)
  console.log(cartItems)
  const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0)
  const tax = subtotal * 0.18
  const shippingCharges = subtotal > 500 ? 0 : 50
  const total = subtotal + tax + shippingCharges
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const checkoutHandler = () => {
    navigate('/login?redirect=/shipping')
  }

  return (
    <>
      <PageTitle title="Your Cart" />
      <Navbar />
      {cartItems.length===0 ? 
      (<div className="empty-cart-container">
          <p className="empty-cart-message">Your cart is empty</p>
          <Link to="/products" className='viewProducts'>View Products</Link>
      </div> ) : 
      (<> 
        <div className="cart-page">
          <div className="cart-items">
            <div className="cart-items-heading">Your Cart</div>
            <div className="cart-table">
              <div className="cart-table-header">
                <div className="header-product">Product</div>
                <div className="header-quantity">Quantity</div>
                <div className="header-total item-total-heading">Item Total</div>
                <div className="header-action">Actions</div>
              </div>

              {/* Cart Item */}
              {cartItems && cartItems.map(item => <CartItem key={item.product} item={item} />)}

            </div>
          </div>

          {/* Price Summary */}
          <div className="price-summary">
            <h3 className="price-summary-heading">Price Summary</h3>
            <div className="summary-item">
              <p className="summary-label">Subtotal : </p>
              <p className="summary-value">{subtotal.toFixed(2)}/-</p>
            </div>
            <div className="summary-item">
              <p className="summary-label">Tax (18%) : </p>
              <p className="summary-value">{tax.toFixed(2)}/-</p>
            </div>
            <div className="summary-item">
              <p className="summary-label">Shipping : </p>
              <p className="summary-value">{shippingCharges.toFixed(2)}/-</p>
            </div>
            <div className="summary-item">
              <p className="summary-total">Total : </p>
              <p className="summary-total">{total.toFixed(2)}/-</p>
            </div>
            <button className="checkout-btn" onClick={checkoutHandler}>Proceed to Checkout</button>
          </div>
        </div>
      </>)}
      <Footer />
    </>
  )
}

export default Cart
