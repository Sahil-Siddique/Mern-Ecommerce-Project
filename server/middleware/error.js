export default (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.message = err.message || "Internal Server Error";

  // Wrong Mongodb id error
  if(err.name==="CastError"){
    err.message = `Resource not found. Invalid: ${err.path}`,
    err.statusCode = 400
  }

  // Duplicate key error
  if(err.code===11000){
    err.message = `This ${Object.keys(err.keyValue)} already exist, please login to continue`,
    err.statusCode = 400
  }

  res.status(err.statusCode).json({
    status: false,
    message: err.message
  })
  
}
