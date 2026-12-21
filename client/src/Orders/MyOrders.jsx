import React, { useEffect } from 'react'
import '../OrderStyles/MyOrders.css'
import Navbar from '../components/Navbar'
import PageTitle from '../components/PageTitle'
import Footer from '../components/Footer'
import { LaunchOutlined } from '@mui/icons-material'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { getAllMyOrders } from '../features/order/orderSlice'
import Loader from '../components/Loader'

function MyOrders() {
  const { orders, loading, error } = useSelector((state) => state.order)
  console.log(orders)
  const dispatch = useDispatch()
  useEffect(() => {
    dispatch(getAllMyOrders())
    if (error) {
      toast.error(error, { position: 'top-center', autoClose: 3000 })
      dispatch(removeErrors())
    }
  }, [dispatch, error])

  return (
    <>
      <PageTitle title='User Order' />
      <Navbar />
      {loading ? <Loader /> : orders.length ? <div className='my-orders-container'>
        <h1>My Orders</h1>
        <div className='table-responsive'>
          <table className='orders-table'>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Items Count</th>
                <th>Status</th>
                <th>Total Price</th>
                <th>View Order</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order)=>(
                <tr key={order._id}>
                  <td>{order._id}</td>
                  <td>{order.orderItems.length}</td>
                  <td>{order.orderStatus}</td>
                  <td>{order.totalPrice}</td>
                  <td>
                    <Link to={`/order/${order._id}`} className='order-link'>
                      <LaunchOutlined />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div> : (
        <div className="no-orders">
          <p className="no-order-message">"No Order Found"</p>
        </div>
      )}
      <Footer />
    </>
  )
}

export default MyOrders
