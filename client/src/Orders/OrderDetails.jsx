import React, { useEffect } from 'react'
import '../OrderStyles/OrderDetails.css'
import PageTitle from '../components/PageTitle'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { getOrderDetails } from '../features/order/orderSlice'
import Loader from '../components/Loader'

function OrderDetails() {
  const {orderId} = useParams();
  const {order, loading, error} = useSelector(state => state.order)
  const dispatch = useDispatch()
  console.log(order)

  useEffect(()=>{
    dispatch(getOrderDetails(orderId))
    if (error) {
      toast.error(error, { position: 'top-center', autoClose: 3000 })
      dispatch(removeErrors())
    }
  },[dispatch, error, orderId])

  const {
    shippingInfo={},
    orderItems = [],
    paymentInfo = {},
    orderStatus,
    totalPrice,
    taxPrice,
    shippingPrice,
    subtotalPrice,
    paidAt
  } = order;

  const finalOrderStatus  = paymentInfo.status !== "succeeded" ? "Cancelled" : orderStatus;
  const orderStatusClass = finalOrderStatus === "Delivered" ? "delivered" : finalOrderStatus.toLowerCase();
  return (
    <>
    <PageTitle title={orderId} />
    <Navbar />
    {loading ? (<Loader />) : (
      <div className="order-box">

        {/* order items table */}
        <div className="table-block">
          <h2 className="table-title">Order Items</h2>
          <table className="table-main">
            <thead>
              <tr>
                <th className="head-cell">Image</th>
                <th className="head-cell">Name</th>
                <th className="head-cell">Quantity</th>
                <th className="head-cell">Price</th>
              </tr>
            </thead>
            <tbody>
              {orderItems.map((item)=>(<tr className="table-row">
                <td className="table-cell"><img src={item.image} alt="Image Item" className="item-img" /> </td>
                <td className="table-cell">{item.name}</td>
                <td className="table-cell">{item.quantity}</td>
                <td className="table-cell">{item.price}/-</td>
              </tr>))}
            </tbody>
          </table>
        </div>

        {/* Shipping Info table */}
        <div className="table-block">
          <h2 className="table-title">Shipping Info</h2>
          <table className="table-main">
            <tbody>
              <tr className="table-row">
                <th className="table-cell">Address</th>
                <td className="table-cell">{`${shippingInfo.address}, ${shippingInfo.city}, ${shippingInfo.state}, ${shippingInfo.country}, ${shippingInfo.pinCode}`}</td>
              </tr>
              <tr className="table-row">
                <th className="table-cell">Phone</th>
                <td className="table-cell">{shippingInfo.phoneNo}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Order Summary */}
        <div className="table-block">
          <h2 className="table-title">Order Summary</h2>
          <table className="table-main">
            <tbody>
              <tr className="table-row">
                <th className="table-cell">Order Status</th>
                <td className="table-cell">
                  <span className={`status-tag ${orderStatusClass}`}>{orderStatus}</span>
                </td>
              </tr>
              <tr className="table-row">
                <th className="table-cell">Payment</th>
                <td className="table-cell">
                  <span className={`pay-tag ${paymentInfo.status === "succeeded" ? "paid" : "unPaid"}`}>{paymentInfo.status}</span>
                </td>
              </tr>
              {paidAt &&(<tr className="table-row">
                <th className="table-cell">Paid At</th>
                <td className="table-cell">{new Date(paidAt).toLocaleString()}</td>
              </tr>)}
              <tr className="table-row">
                <th className="table-cell">Item Price</th>
                <td className="table-cell">{subtotalPrice}/-</td>
              </tr>
              <tr className="table-row">
                <th className="table-cell">Tax Price</th>
                <td className="table-cell">{taxPrice}/-</td>
              </tr>
              <tr className="table-row">
                <th className="table-cell">Shipping Price</th>
                <td className="table-cell">{shippingPrice}/-</td>
              </tr>
              <tr className="table-row">
                <th className="table-cell">Total Price</th>
                <td className="table-cell">{totalPrice}/-</td>
              </tr>
            </tbody>
          </table>
        </div>

      </div>
    )}
    <Footer />
    </>
  )
}

export default OrderDetails
