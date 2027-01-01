import React, { useEffect } from 'react'
import '../AdminStyles/OrdersList.css'
import { useDispatch, useSelector } from 'react-redux'
import PageTitle from '../components/PageTitle'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import Loader from '../components/Loader'
import { toast } from 'react-toastify'
import { clearMessage, deleteOrder, fetchAllOrders, removeErrors, removeSuccess } from '../features/admin/adminSlice'
import { Link } from 'react-router-dom'
import { Delete, Edit } from '@mui/icons-material'

function OrdersList() {
  const {loading, error, orders, success, message} = useSelector(state=>state.admin)
  const dispatch = useDispatch()
  
  useEffect(()=>{
    dispatch(fetchAllOrders())
  },[dispatch])

  const handleDelete = (orderId) => {
    const confirm = window.confirm("Are you sure you want to delete this order?")
    if(confirm){
      dispatch(deleteOrder(orderId))
    }
  }

  useEffect(() => {
    if(success){
      toast.error(message, {position: "top-center", autoClose: 3000});
      dispatch(removeSuccess())
      dispatch(clearMessage())
      dispatch(fetchAllOrders())
    }
    if(error){
      toast.error(error, {position: "top-center", autoClose: 3000});
      dispatch(removeErrors())
    }
  },[success, error, dispatch])

  if(!orders || orders.length===0){
    return(
      <>
      <PageTitle title="All Orders" />
      <Navbar />
      <div className="no-orders-container">
        <h1>No Orders Found</h1>
      </div>
      <Footer />
      </>
    )
  } 

  return (
    <>
    {loading ? <Loader /> : (
      <>
      <PageTitle title="All Orders" />
      <Navbar />
      <div className="ordersList-container">
        <h1 className="ordersList-title">All Orders</h1>
        <div className="ordersList-table-container">
          <table className="ordersList-table">
            <thead>
              <tr>
                <th>SR No</th>
                <th>Order ID</th>
                <th>Status</th>
                <th>Total Price</th>
                <th>Number Of Items</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {orders && orders.map((order, index)=>(
                <tr key={order._id}>
                  <td>{index + 1}</td>
                  <td>{order._id}</td>
                  <td className={`order-status ${order.orderStatus.toLowerCase()}`} >{order.orderStatus}</td>
                  <td>{order.totalPrice.toFixed(2)}/-</td>
                  <td>{order.orderItems.length}</td>
                  <td>
                    <Link to={`/admin/order/${order._id}`} className="action-icon edit-icon"><Edit/></Link>
                    <button className="action-btn delete-icon" onClick={()=>handleDelete(order._id)} ><Delete/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Footer />
      </>
    )}  
    </>
  )
}

export default OrdersList
