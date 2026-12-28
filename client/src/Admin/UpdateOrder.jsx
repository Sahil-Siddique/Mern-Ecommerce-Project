import React, { useEffect, useState } from 'react'
import '../AdminStyles/UpdateOrder.css'
import PageTitle from '../components/PageTitle'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { getOrderDetails } from '../features/order/orderSlice'
import Loader from '../components/Loader'
import { toast } from 'react-toastify'
import { removeErrors, removeSuccess, updateOrderStatus } from '../features/admin/adminSlice'

function UpdateOrder() {
  const { order, loading: orderLoading } = useSelector((state) => state.order)
  const { success, loading: adminLoading, error } = useSelector((state) => state.admin)
  const [status, setStatus] = useState('')
  const { orderId } = useParams()
  const dispatch = useDispatch()
  const loading = orderLoading || adminLoading

  useEffect(() => {
    dispatch(getOrderDetails(orderId))
  }, [dispatch, orderId])

  const { shippingInfo = {}, orderItems = [], paymentInfo = {}, orderStatus, totalPrice } = order

  const paymentStatus = paymentInfo.status==='succeeded' ? 'Paid' : 'Not Paid'
  const finalOrderStatus = paymentStatus==='Not Paid' ? 'Cancelled' : orderStatus
  
  const handleOrderStatus = () =>{
    if(!status){
      toast.error('Please select a status', {position: "top-center", autoClose: 3000})
      return
    }
    dispatch(updateOrderStatus({orderId, status}))
  }

  useEffect(() => {
    if(error){
      toast.error(error, {position: "top-center", autoClose: 3000});
      dispatch(removeErrors())
    }
    if(success){
      toast.success("Order status updated successfully", {position: "top-center", autoClose: 3000});
      dispatch(removeSuccess())
      dispatch(getOrderDetails(orderId))
    }
  },[error, success, orderId, dispatch])

  return (
    <>
      <PageTitle title='Update Order' />
      <Navbar />
      {loading ? (
        <Loader />
      ) : (
        <div className='order-container'>
          <h1 className='order-title'>Update order</h1>

          <div className='order-details'>
            <h2>Order Information</h2>
            <p>
              <strong>Order ID: </strong>
              {orderId}
            </p>
            <p>
              <strong>Shipping Address: </strong>
              {shippingInfo.address}, {shippingInfo.city}, {shippingInfo.state}, {shippingInfo.country}-{shippingInfo.pinCode}
            </p>
            <p>
              <strong>Phone: </strong>
              {shippingInfo.phoneNo}
            </p>
            <p>
              <strong>Order Status: </strong>
              {finalOrderStatus}
            </p>
            <p>
              <strong>Payment Status: </strong>
              {paymentStatus}
            </p>
            <p>
              <strong>Total Price: </strong>
              {totalPrice.toFixed(2)}/-
            </p>
          </div>

          <div className='order-items'>
            <h2>Order Items</h2>
            <table className='order-table'>
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Quantity</th>
                  <th>Price</th>
                </tr>
              </thead>
              <tbody>
                {orderItems.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <img src={item.image} alt={item.name} className='order-item-image' />
                    </td>
                    <td>{item.name}</td>
                    <td>{item.quantity}</td>
                    <td>{item.price}/-</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className='order-status'>
            <h2>Update Status</h2>
            <select className='status-select' value={status} onChange={(e) => setStatus(e.target.value)} disabled={loading || orderStatus==='Delivered'}>
              <option value=''>Select Status</option>
              <option value='Shipped'>Shipped</option>
              <option value='On The Way'>On The Way</option>
              <option value='Delivered'>Delivered</option>
            </select>
            <button className='update-button' onClick={handleOrderStatus} disabled={loading || !status || orderStatus==='Delivered'} >Update Status</button>
          </div>
        </div>
      )}
      <Footer />
    </>
  )
}

export default UpdateOrder
