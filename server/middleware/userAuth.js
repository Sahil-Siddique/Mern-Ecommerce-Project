import handleAsyncError from "./handleAsyncError.js";
import HandleError from "../utils/handleError.js";
import jwt from "jsonwebtoken"
import User from "../models/userModel.js"

export const verifyUserAuth = handleAsyncError(async (req, res, next) => {
  const token = req.cookies.token;
  // console.log(token)
  if(!token){
    return next(new HandleError('Authentication is missing, Please login to access this route', 401))
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET)
  req.user = await User.findById(decoded.id)
  next()
  
})

export const roleBasedAccess = (...roles) => {
  return (req, res, next) => {
    if(!roles.includes(req.user.role)){
      return next(new HandleError('You are not allowed to access this route', 403))
    }
    next()
  }
}