import React, {useEffect, useState} from 'react'
import '../UserStyles/Form.css'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { login, removeErrors, removeSuccess } from '../features/user/userSlice'
import { toast } from 'react-toastify'

function Login() {
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const {error, loading, success, isAuthenticated} = useSelector((state) => state.user);
  const location = useLocation();
  const redirect = new URLSearchParams(location.search).get("redirect") || "/";
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const loginSubmit = (e) => {
    e.preventDefault();
    dispatch(login({ email: loginEmail, password: loginPassword }));
  }

  useEffect(() => {
    if(error && error !== "Authentication is missing, Please login to access this route"){
      toast.error(error, {position: "top-center", autoClose: 3000});
      dispatch(removeErrors())
    }
  }, [error, dispatch])

  useEffect(() => {
      if(success){
        toast.success("Login Successful", {position: "top-center", autoClose: 3000});
        dispatch(removeSuccess())
      }
    }, [success, dispatch]) 

    useEffect(() => {
      if(isAuthenticated){
        navigate(redirect)
      }
    }, [isAuthenticated])

  return (
    <div className="form-container container">
      <div className="form-content">
        <form className="form" onSubmit={loginSubmit}>
          <div className="input-group">
            <input type="email" placeholder="Email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} />
          </div>
          <div className="input-group">
            <input type="password" placeholder="Password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} />
          </div>
          <button className="authBtn">Sign In</button>
          <p className="form-links">Forgot your password? <Link to="/password/forgot">Reset Here</Link> </p>
          <p className="form-links">Don't have an account?Sign up here <Link to="/register">Sign Up </Link> </p>
        </form>
      </div>
    </div>
    
  )
}

export default Login
