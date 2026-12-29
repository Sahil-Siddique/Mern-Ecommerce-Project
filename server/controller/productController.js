import Product from '../models/productModel.js'
import HandleError from '../utils/handleError.js'
import handleAsyncError from '../middleware/handleAsyncError.js'
import APIFunctionality from '../utils/apiFunctionality.js'
import {v2 as cloudinary} from 'cloudinary'

// create product
export const createProduct = handleAsyncError(async (req, res, next) => {
  let image = [];
  if(typeof req.body.image === 'string'){
    image.push(req.body.image)
  }else{
    image=req.body.image
  }

  const imageLinks = [];
  for(let i=0; i<image.length; i++){
    const result = await cloudinary.uploader.upload(image[i],{
      folder: "products",
    })
    imageLinks.push({
      public_id: result.public_id,
      url: result.secure_url
    })
  }

  req.body.image = imageLinks
  req.body.user = req.user.id
  const product = await Product.create(req.body)
  res.status(201).json({
    success: true,
    product,
  })
  console.log(req.body)
})

// get all products
export const getAllProduct = handleAsyncError(async (req, res, next) => {

  // const products = await Product.find();
  const resultPerPage = 4
  const apiFeatures = new APIFunctionality(Product.find(), req.query).search().filter()

  // Getting filtered query before pagination
  const filteredQuery = apiFeatures.query.clone()
  const productCount = await filteredQuery.countDocuments()
  const totalPages = Math.ceil(productCount / resultPerPage)
  const currentPage = Number(req.query.page) || 1

  if (currentPage > totalPages && productCount > 0) {
    return next(new HandleError('Page not found', 404))
  }

  // Pagination
  apiFeatures.pagination(resultPerPage)
  const products = await apiFeatures.query
  
  if (!products || products.length === 0) {
    return next(new HandleError('Products not found', 404))
  }

  res.status(200).json({
    success: true,
    products,
    productCount,
    resultPerPage,
    totalPages,
    currentPage,
  })
})

// update product
export const updateProduct = handleAsyncError(async (req, res, next) => {
  let product = await Product.findById(req.params.id)
  if (!product) {
    return next(new HandleError('product not found', 500))
  }

  let images = [];
  if(typeof req.body.image === 'string')  {
    images.push(req.body.image)
  }
  else if(Array.isArray(req.body.image)){
    images = req.body.image
  }

  if(images.length > 0){
    // Destroy old images
    for(let i=0; i<product.image.length; i++){
      await cloudinary.uploader.destroy(product.image[i].public_id)
    }
    // Upload new images
    const imageLinks = [];
    for(let i=0; i<images.length; i++){
      const result = await cloudinary.uploader.upload(images[i],{
        folder: "products",
      })
      imageLinks.push({
        public_id: result.public_id,
        url: result.secure_url
      })
    }
    req.body.image = imageLinks;
  }

  product = await Product.findByIdAndUpdate( req.params.id, req.body, {
    // new: true,
    returnDocument: 'after',
    runValidators: true,
  })

  res.status(200).json({
    success: true,
    product,
  })
})

// delete product
export const deleteProduct = handleAsyncError(async (req, res, next) => {
  const product = await Product.findByIdAndDelete(req.params.id)
  if (!product) {
    return next(new HandleError('product not found', 500))
  }
  // Destroy old images
  for(let i=0; i<product.image.length; i++){
    await cloudinary.uploader.destroy(product.image[i].public_id)
  }
  res.status(200).json({
    success: true,
    message: 'Product deleted successfully',
    product,
  })
})

// Accesing Product Details
export const getSingleProduct = handleAsyncError(async (req, res, next) => {
  const product = await Product.findById(req.params.id)
  if (!product) {
    return next(new HandleError('product not found', 500))
  }
  res.status(200).json({
    success: true,
    product,
  })
})

// creating and updating review
export const createProductReview = handleAsyncError(async (req, res, next) => {
   const {rating, comment, productId} = req.body;
   const review = {
     user: req.user._id,
     name: req.user.name,
     rating: Number(rating),
     comment
   }
   const product = await Product.findById(productId)
   const isReviewed = product.reviews.find((review) => review.user.toString() === req.user.id);
   if (isReviewed) {
     product.reviews.forEach((review) => {
       if (review.user.toString() === req.user.id) {
         (review.rating = rating), (review.comment = comment)
       }
     })
   } else {
     product.reviews.push(review)
     product.numOfReviews = product.reviews.length
   }

   //  product.ratings = product.reviews.reduce((acc, item) => item.rating + acc, 0) / product.reviews.length
   let sum = 0;
  product.reviews.forEach((review) => {
   sum += review.rating
  })
  product.ratings = product.reviews.length > 0 ? sum / product.reviews.length : 0 ;
   

   await product.save({ validateBeforeSave: false })
   res.status(200).json({
     success: true,
     product
   })

})

// Getting reviews of a product
export const getReviews = handleAsyncError(async (req, res, next) => {
  const product = await Product.findById(req.query.id)
  if(!product) {
    return next(new HandleError('Product not found', 404))
  }
  res.status(200).json({
    success: true,
    reviews: product.reviews
  })
})

// Delete reviews by User
export const deleteReview = handleAsyncError(async (req, res, next) => {
  const product = await Product.findById(req.query.productId)
  if(!product) {
    return next(new HandleError('Product not found', 404))
  }

  // Find user's review
  const reviewExists = product.reviews.find(
    review => review.user.toString() === req.user.id
  );

  if (!reviewExists) {
    return next(new HandleError("Review not found or unauthorized", 404));
  }

  const reviews = product.reviews.filter(review => review.user.toString() !== req.user.id)

  let sum = 0;
  reviews.forEach((review) => {
   sum += review.rating
  })

  product.reviews = reviews
  product.numOfReviews = reviews.length
  product.ratings = reviews.length > 0 ? sum / reviews.length : 0 ;

  await product.save({ validateBeforeSave: false })
  res.status(200).json({
    success: true,
    reviews: product.reviews
  })
})

// Admin - delete review
export const delReviewByAdmin = handleAsyncError(async (req, res, next) => {
  const product = await Product.findById(req.query.productId)
  if(!product) {
    return next(new HandleError('Product not found', 404))
  }

  const reviews = product.reviews.filter(review => review._id.toString() !== req.query.reviewId)
  if(reviews.length===product.reviews.length){
    return next(new HandleError('Review not found', 404))
  }
  
  let sum = 0;
  reviews.forEach((review) => {
   sum += review.rating
  })

  product.reviews = reviews
  product.numOfReviews = reviews.length
  product.ratings = reviews.length > 0 ? sum / reviews.length : 0 ;

  await product.save({ validateBeforeSave: false })
  res.status(200).json({
    success: true,
    message: "Review Deleted Successfully",
    reviews: product.reviews
  })
})


//Admin - get all products
export const getAdminProducts = handleAsyncError(async (req, res, next) => {
  const products = await Product.find()
  res.status(200).json({
    success: true,
    products,
  })
})


