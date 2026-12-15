import React, { useEffect, useState } from 'react'
import '../UserStyles/Form.css'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useSelector, useDispatch } from 'react-redux'
import { register, removeErrors, removeSuccess } from '../features/user/userSlice'
import imageCompression from 'browser-image-compression';

function Register() {
  const [user, setUser] = useState({
    name: '',
    email: '',
    password: '',
  })
  const [avatar, setAvatar] = useState('')
  const [avatarPreview, setAvatarPreview] = useState('./images/profile.png')
  const { name, email, password } = user
  const { success, error, loading } = useSelector((state) => state.user)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const registerDataChange = async (e) => {
    if (e.target.name === 'avatar') {
      const file = e.target.files[0];
      if (file) {
        if (file.size < 1 * 1024 * 1024) {
          setAvatar(file);
          setAvatarPreview(URL.createObjectURL(file));
        } 
        else {
          try {
            const options = {maxSizeMB: 0.5, maxWidthOrHeight: 500, useWebWorker: true};
            const compressedFile = await imageCompression(file, options);
            setAvatar(compressedFile);
            setAvatarPreview(URL.createObjectURL(compressedFile));
          } catch (error) {
            toast.error("Image compression failed");
            console.error(error);
          }
        }
      }
    } 
    else {
      setUser({...user, [e.target.name]: e.target.value});
    }
  };

  const registerSubmit = (e) => {
    e.preventDefault()

    if (!name || !email || !password || !avatar) {
      toast.error('Please fill out all required fields', {
        position: 'top-center',
        autoClose: 3000,
      })
      return
    }

    const myForm = new FormData()
    myForm.append('name', name)
    myForm.append('email', email)
    myForm.append('password', password)
    myForm.append('avatar', avatar)

    dispatch(register(myForm))
  }

  useEffect(() => {
    if (error && error !== "Authentication is missing, Please login to access this route") {
      toast.error(error, { position: 'top-center', autoClose: 3000 })
      dispatch(removeErrors())
    }
  }, [error, dispatch])
  useEffect(() => {
    if (success) {
      toast.success('Registration Successful', { position: 'top-center', autoClose: 3000 })
      dispatch(removeSuccess())
      navigate('/login')
    }
  }, [success, dispatch])

  return (
    <div className='form-container container'>
      <div className='form-content'>
        <form action='' className='form' onSubmit={registerSubmit} >
          <h2>Sign Up</h2>
          <div className='input-group'>
            <input type='text' name='name' placeholder='Username' value={name} onChange={registerDataChange} />
          </div>
          <div className='input-group'>
            <input type='email' name='email' placeholder='Email' value={email} onChange={registerDataChange} />
          </div>
          <div className='input-group'>
            <input type='password' name='password' placeholder='Password' value={password} onChange={registerDataChange} />
          </div>
          <div className='input-group avatar-group'>
            <input type='file' name='avatar' className='file-input' accept='image/*' onChange={registerDataChange} />
            <img className='avatar' src={avatarPreview} alt='Avatar Preview' />
          </div>
          <button className='authBtn'>{loading ? 'Signing Up...' : 'Sign Up'}</button>
          <p className='form-links'>
            Already have an account?<Link to='/login'>Sign in here</Link>{' '}
          </p>
        </form>
      </div>
    </div>
  )
}

export default Register
