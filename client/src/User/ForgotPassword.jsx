import React, { useEffect, useState } from 'react'
import '../UserStyles/Form.css'
import PageTitle from '../components/PageTitle'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { useDispatch, useSelector } from 'react-redux'
import { forgotPassword, removeErrors, removeSuccess } from '../features/user/userSlice'
import { toast } from 'react-toastify'

function ForgotPassword() {
  const {loading, error, message, success} = useSelector(state => state.user)
  const dispatch = useDispatch()
  const [email, setEmail] = useState("")
  const forgotPasswordEmail = (e) =>{
    e.preventDefault()
    const myForm = new FormData;
    myForm.set('email', email)
    dispatch(forgotPassword(myForm))
    setEmail("")
  }
  
  useEffect(() => {
      if(error && error !== "Authentication is missing, Please login to access this route"){
        toast.error(error, {position: "top-center", autoClose: 3000});
        dispatch(removeErrors())
      }
    },[error, dispatch])
  
    useEffect(() => {
      if(success){
        toast.success(message, {position: "top-center", autoClose: 3000});
        dispatch(removeSuccess())
      }
    },[success, dispatch]) 

  return (
    <>
      <PageTitle title="Forgot Password" />
      <Navbar />
      <div className="container forgot-container">
        <div className="form-content email-group">
          <form className="form" onSubmit={forgotPasswordEmail}>
            <h2>Forgot Password</h2>
            <div className="input-group">
              <input type="email" placeholder='Enter your registered email' name='email'
               value={email} onChange={(e)=>setEmail(e.target.value)} />
            </div>
            <button className="authBtn">{loading ? "Sending" : "Send"}</button>
          </form>
        </div>
      </div>

      <Footer />
    </>
  )
}

export default ForgotPassword
