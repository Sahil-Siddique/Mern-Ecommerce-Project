import React from 'react'
import '../CartStyles/Payment.css'
import PageTitle from '../components/PageTitle'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import CheckoutPath from './CheckoutPath'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useSelector } from 'react-redux'
import { toast } from 'react-toastify'

function Payment() {
  const {total} = JSON.parse(sessionStorage.getItem('orderInfo'));
  const navigate = useNavigate()
  const {user} = useSelector(state=>state.user)
  const {shippingInfo} = useSelector(state=>state.cart)
  const completePayment = async(amount) => {
    try{
      const {data:keyData} = await axios.get('/api/v1/getKey');
      const {key} = keyData;

      const {data:orderData} = await axios.post('/api/v1/payment/process',{amount});
      const {order} = orderData;
      
      const options = {
        key, 
        amount,
        currency: 'INR',
        name: 'ShopBox',
        description: 'Ecommerce Website Payment Transaction',
        order_id: order.id,
        // callback_url: '/api/v1/paymentVerification',
        handler: async function (response) {
          const {data} = await axios.post('/api/v1/paymentVerification', {
            razorpay_payment_id: response.razorpay_payment_id, 
            razorpay_order_id: response.razorpay_order_id, 
            razorpay_signature: response.razorpay_signature
          })
          if(data.success){
            navigate(`/paymentSuccess?reference=${data.reference}`)
          }
          else{
            alert('Payment Verification Failed')
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
          contact: `+91 ${shippingInfo.phoneNumber}`
        },
        theme: {
          color: '#F37254'
        },
      };
      console.log(options)

      const rzp = new Razorpay(options);
      rzp.open();
    } catch(error){
      toast.error(error.message,{position:'top-center', autoClose:3000});
    }
  }

  return (
    <>
      <PageTitle title="Payment" />
      <Navbar />
      <CheckoutPath activePath={2} />
      <div className="payment-container">
        <Link to="/order/confirm" className='payment-go-back'>Go Back</Link>
        <button className="payment-btn" onClick={()=>completePayment(total)}>Pay ( {total}/- )</button>
      </div>
      <Footer />
    </>
  )
}

export default Payment
