import React, { useEffect, useState } from 'react'
import '../UserStyles/Form.css'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import imageCompression from 'browser-image-compression'
import { toast } from 'react-toastify'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { removeErrors, removeSuccess, updateProfile } from '../features/user/userSlice'
import Loader from '../components/Loader'
import PageTitle from '../components/PageTitle'

function UpdateProfile() {
  const {user, error, success, message, loading} = useSelector((state) => state.user);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [avatar, setAvatar] = useState("");
  const [avatarPreview, setAvatarPreview] = useState(user.avatar.url || '/images/profile.png');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const profileImageUpdate = async (e) => {
    const file = e.target.files[0];
    if (!file){
      toast.error("Can't read file or No file selected");
    }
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

  const updateSubmit = (e) => {
    e.preventDefault();
    const myForm = new FormData();
    myForm.set('name', name);
    myForm.set('email', email);
    myForm.set('avatar', avatar);
    dispatch(updateProfile(myForm));
  }

  useEffect(() => {
      if(error){
        toast.error(error, {position: "top-center", autoClose: 3000});
        dispatch(removeErrors())
      }
    },[error, dispatch])

    useEffect(() => {
      if(success){
        toast.success(message, {position: "top-center", autoClose: 3000});
        dispatch(removeSuccess())
        navigate('/profile')
      }
    },[success, dispatch])  

  return (
    <>
      <Navbar />
      <PageTitle title="Profile Update" />
      {loading ? <Loader /> : (<div className="container update-container">
        <div className="form-content">
          <form className="form" onSubmit={updateSubmit}>
            <h2>Update Profile</h2>
            <div className="input-group avatar-group">
              <input type="file" className="file-input" accept='image/*' name='avatar' onChange={profileImageUpdate} />
              <img src={avatarPreview} alt="User Profile" className="avatar" />
            </div>

            <div className="input-group">
              <input type="text" value={name} name='name' onChange={(e) => setName(e.target.value)} />
            </div>  

            <div className="input-group">
              <input type="email" value={email} name='email' onChange={(e) => setEmail(e.target.value)} />
            </div>  

            <button className="authBtn">Update</button>
          </form>
        </div>
      </div>)}
      <Footer />
    </>
  )
}

export default UpdateProfile
