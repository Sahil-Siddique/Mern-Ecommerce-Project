import React, { useEffect, useState } from 'react'
import '../AdminStyles/UpdateProduct.css'
import Navbar from '../components/Navbar'
import PageTitle from '../components/PageTitle'
import Footer from '../components/Footer'
import { useDispatch, useSelector } from 'react-redux'
import { removeErrors, removeSuccess, updateProduct } from '../features/admin/adminSlice'
import { useNavigate, useParams } from 'react-router-dom'
import { getProductDeatails } from '../features/products/productSlice'
import { toast } from 'react-toastify'

function UpdateProduct() {
  const {product} = useSelector(state => state.product)
  const {loading, error, success} = useSelector(state => state.admin)
  const [name, setName] = useState("")
  const [price, setPrice] = useState("")
  const [description, setDescription] = useState("")
  const [category, setCategory] = useState("")
  const [stock, setStock] = useState("")
  const [image, setImage] = useState([])
  const [oldImage, setOldImage] = useState([])
  const [imagePreview, setImagePreview] = useState([])
  const categories = ["Fashion", "Mobile", "Electronics", "Appliances", "Beauty", "Books", "Toys", "Furniture"]
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const {updateId} = useParams()

  useEffect(()=>{
    dispatch(getProductDeatails(updateId))
  },[dispatch, updateId])

  useEffect(()=>{
    if(product){
      setName(product.name)
      setPrice(product.price)
      setDescription(product.description)
      setCategory(product.category)
      setStock(product.stock)
      setOldImage(product.image)
    }
  },[product])
  
  const handleImageChange = (e) =>{
    const files = Array.from(e.target.files);
    setImage([]);
    setImagePreview([]);

    files.forEach((file)=> {
      const reader = new FileReader();
      reader.onload=()=>{
        if(reader.readyState === 2){
          setImagePreview((old)=>[...old, reader.result]);
          setImage((old)=>[...old, reader.result]);
        }
      }
      reader.readAsDataURL(file);
    })
  }

  const updateProductSubmit = (e) =>{
    e.preventDefault();
    const formData = new FormData();
    formData.append("name", name);
    formData.append("price", price);
    formData.append("description", description);
    formData.append("category", category);
    formData.append("stock", stock);
    image.forEach((img) => {
      formData.append("image", img);
    });
    console.log(formData)
    dispatch(updateProduct({id:updateId,formData}))
  }

  useEffect(()=>{
    if(success){
      toast.success("Product Updated Succesfully", {position: "top-center", autoClose: 3000});
      dispatch(removeSuccess())
      navigate('/admin/products')
    }
    if(error){
      toast.error(error, {position: "top-center", autoClose: 3000});
      dispatch(removeErrors())
    }
  },[dispatch, error, success])

  return (
    <>
      <PageTitle title='Update Product' />
      <Navbar />
      <div className='update-product-wrapper'>
        <h1 className='update-product-title'>Update Product</h1>
        <form className='update-product-form' onSubmit={updateProductSubmit}>
          <label htmlFor='name'>Product Name</label>
          <input type='text' id='name' name='name' className='update-product-input' value={name} onChange={(e) => setName(e.target.value)} required />

          <label htmlFor='price'>Product Price</label>
          <input type='number' id='price' name='price' className='update-product-input' value={price} onChange={(e) => setPrice(e.target.value)} required />

          <label htmlFor='description'>Product Description</label>
          <textarea type='text' id='description' name='description' className='update-product-textarea' value={description} onChange={(e) => setDescription(e.target.value)} required />

          <label htmlFor='category'>Product Category</label>
          <select name='category' id='category' className="update-product-select" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Choose A Category</option>
          {categories.map((category)=>(
            <option value={category} key={category}> {category} </option>
          ))}
          </select>

          <label htmlFor='stock'>Product Stock</label>
          <input type='number' id='stock' name='stock' className='update-product-input' value={stock} onChange={(e) => setStock(e.target.value)} required />
-
          <label htmlFor='image'>Product Images</label>
          <div className="update-product-file-wrapper">
            <input type="file" id='image' name='image' accept='image/' className="update-product-file-input" onChange={handleImageChange} multiple />
          </div>

          <div className="update-product-preview-wrapper">
            {imagePreview.map((img, index)=>(
              <img src={img} alt="Product Preview" className="update-product-preview-image" key={index} />
            ))}
          </div>
          <div className="update-product-old-images-wrapper">
            {oldImage.map((img, index)=>(
              <img src={img.url} alt="Old Product Preview" className="update-product-old-image" key={index} />
            ))}
          </div>
          <button className="update-product-submit-btn">{loading?'Updating....':'Update'}</button>
        </form>
      </div>
      <Footer />
    </>
  )
}

export default UpdateProduct
