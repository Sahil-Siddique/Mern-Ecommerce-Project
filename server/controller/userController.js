import User from '../models/userModel.js'
import handleAsyncError from '../middleware/handleAsyncError.js'
import sendToken from '../utils/jwtToken.js'
import HandleError from '../utils/handleError.js'
import { sendEmail } from '../utils/sendEmail.js'
import crypto from 'crypto'
import { v2 as cloudinary } from 'cloudinary'

// Register user
export const registerUser = handleAsyncError(async (req, res, next) => {  
  if (!req.body || !req.body.name || !req.body.email || !req.body.password) {
    return next(new HandleError('Please fill all required fields', 400))
  }
  if (!req.files || !req.files.avatar) {
    return next(new HandleError('Please upload an avatar', 400))
  }

  const { name, email, password } = req.body
  const avatar = req.files.avatar

  if (await User.findOne({ email })) {
    return next(new HandleError('Email already exists, you can log in instead or try with another email', 400))
  }
  
  // Upload image to Cloudinary
  const cloudStart = performance.now()
  const myCloud = await cloudinary.uploader.upload(avatar.tempFilePath, {
    folder: 'avatars',
    width: 150,
    crop: 'scale',
  })
  console.log('Cloudinary:', (performance.now() - cloudStart).toFixed(2), 'ms')

  // Create user
  const user = await User.create({
    name,
    email,
    password,
    avatar: {
      public_id: myCloud.public_id,
      url: myCloud.secure_url,
    },
  })

  sendToken(user, 201, res)
})

// login user
export const loginUser = handleAsyncError(async (req, res, next) => {
  if (!req.body) {
    return next(new HandleError('Request body is empty', 400))
  }
  const { email, password } = req.body
  if (!email || !password) {
    return next(new HandleError('email and password cannot be empty', 400))
  }
  const user = await User.findOne({ email }).select('+password')
  if (!user) {
    return next(new HandleError('Invalid email or password', 401))
  }

  const isMatched = await user.verifyPassword(password)

  if (!isMatched) {
    return next(new HandleError('Invalid email or password', 401))
  }
  sendToken(user, 200, res)
})

// LogOut
export const logoutUser = handleAsyncError(async (req, res, next) => {
  // res.cookie("token", null, {
  //   expires: new Date(Date.now()),
  //   httpOnly: true
  // })

  //   res.status(200).json({
  //   success: true,
  //   message: "Logged out successfully"
  // })

  res
    .status(200)
    .cookie('token', null, {
      expires: new Date(Date.now()),
      httpOnly: true,
    })
    .json({
      success: true,
      message: 'Logged out successfully',
    })
})

// forgot Password
export const requestResetPassword = handleAsyncError(async (req, res, next) => {
  const email = req.body.email
  const user = await User.findOne({ email })

  if (!user) {
    return next(new HandleError('User not found', 404))
  }

  let resetToken;
  try {
    resetToken = await user.genrateResetPasswordToken()      
    await user.save({ validateBeforeSave: false })
  } catch (err) {
    return next(new HandleError(`Password reset token could not be sent {${err.message}} `, 500))
  }

  const resetPasswordUrl = `${process.env.FRONTEND_URL}password/reset/${resetToken}`
  const message = `Use the following link to reset your password: ${resetPasswordUrl} \n\n This link will expire in 30 minutes \n\n if you did not request this, please ignore this email`
  console.log(resetPasswordUrl)

  try {
    // send mail
    await sendEmail({
      email: user.email,
      subject: 'Password Reset Request',
      message,
    })
    res.status(200).json({
      success: true,
      message: `Email sent to ${user.email} successfully`,
    })
  } catch (err) {
    user.resetPasswordToken = undefined
    user.resetPasswordExpire = undefined
    await user.save({ validateBeforeSave: false })
    return next(new HandleError(`Email could not be sent, please try again later {${err.message}} `, 500))
  }
})

// reset password
export const resetPassword = handleAsyncError(async (req, res, next) => {
  const resetPasswordToken = crypto.createHash('sha256').update(req.params.token).digest('hex')
  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
  })

  if (!user) {
    return next(new HandleError('Password reset token is invalid or has been expired', 400))
  }
  const { password, confirmPassword } = req.body
  if (password !== confirmPassword) {
    return next(new HandleError('Password and confirm password do not match', 400))
  }

  user.password = password
  user.resetPasswordToken = undefined
  user.resetPasswordExpire = undefined
  await user.save()
  sendToken(user, 200, res)
})

// User Detail
export const getUserDetails = handleAsyncError(async (req, res, next) => {
  const user = await User.findById(req.user.id)
  res.status(200).json({
    success: true,
    user,
  })
})

// Update User Password
export const updatePassword = handleAsyncError(async (req, res, next) => {
  const user = await User.findById(req.user.id).select('+password')
  const { oldPassword, newPassword, confirmPassword } = req.body
  if (!oldPassword || !newPassword || !confirmPassword) {
    return next(new HandleError('All fields are required', 400))
  }
  if (newPassword !== confirmPassword) {
    return next(new HandleError('Enterd Password and confirm password do not match', 400))
  }
  const isMatched = await user.verifyPassword(oldPassword)
  if (!isMatched) {
    return next(new HandleError('Old password is incorrect', 400))
  }
  user.password = newPassword
  await user.save()
  sendToken(user, 200, res)
})

// Update User Detail
export const updateProfile = handleAsyncError(async (req, res, next) => {
  const { name, email, avatar } = req.body
  const updateDetails = {
    name,
    email,
  }
  
  if(avatar!==""){
    const avatar = req.files.avatar
    const user = await User.findById(req.user.id);
    const imageId = user.avatar.public_id;
    
    // Update image in Cloudinary
    await cloudinary.uploader.destroy(imageId)       // delete old image
    const cloudStart = performance.now()
    const myCloud = await cloudinary.uploader.upload(avatar.tempFilePath, {
      folder: 'avatars',
      width: 150,
      crop: 'scale',
    })
    console.log('Cloudinary:', (performance.now() - cloudStart).toFixed(2), 'ms')
    updateDetails.avatar = {
        public_id: myCloud.public_id,
        url: myCloud.secure_url,
      }
  }

  const user = await User.findByIdAndUpdate(req.user.id, updateDetails, {
    // new: true,
    returnDocument: 'after',
    runValidators: true,
  })

  await user.save()
  res.status(200).json({
    success: true,
    user,
    message: 'Profile updated successfully'
  })
})

// Admin- Get all users
export const getAllUser = handleAsyncError(async (req, res, next) => {
  const users = await User.find()
  res.status(200).json({
    success: true,
    users,
  })
})

// Admin- Get single users
export const getSingleUser = handleAsyncError(async (req, res, next) => {
  const user = await User.findById(req.params.id)
  if (!user) {
    return next(new HandleError('User not found', 404))
  }
  res.status(200).json({
    success: true,
    user,
  })
})

// admin - update user role
export const updateUserRole = handleAsyncError(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      // new: true,
      returnDocument: 'after',
      runValidators: true,
    },
  )
  if(!user) {
    return next(new HandleError('User not found', 404))
  }
  res.status(200).json({
    success: true,
    user,
  })
})

//admin - delete user
export const deleteUser = handleAsyncError(async (req, res, next) => {
  const user = await User.findById(req.params.id)
  if (!user) {
    return next(new HandleError('User not found', 404))
  }
  // delete avatar in cloudinary
  const imageId = user.avatar.public_id;
  await cloudinary.uploader.destroy(imageId)
  // delete user
  await User.findByIdAndDelete(req.params.id)

  res.status(200).json({
    success: true,
    message: 'User deleted successfully',
    user
  })
})
