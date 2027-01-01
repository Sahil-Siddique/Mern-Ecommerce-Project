import React, { useEffect, useState } from 'react'
import '../AdminStyles/CreateProduct.css'
import Navbar from '../components/Navbar'
import PageTitle from '../components/PageTitle'
import Footer from '../components/Footer'
import { useDispatch, useSelector } from 'react-redux'
import { createProduct, removeErrors, removeSuccess } from '../features/admin/adminSlice'
import { toast } from 'react-toastify'

function CreateProduct() {
  const {success, loading, error} = useSelector(state => state.admin)
  const dispatch = useDispatch()
  const [name, setName] = useState("")
  const [price, setPrice] = useState("")
  const [description, setDescription] = useState("")
  const [category, setCategory] = useState("")
  const [stock, setStock] = useState("")
  const [image, setImage] = useState([])
  const [imagePreview, setImagePreview] = useState([])
  const categories = ["Fashion", "Mobile", "Electronics", "Appliances", "Beauty", "Books", "Toys", "Furniture"]

  const createProductImage = (e) => {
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

  const createProductSubmit = (e) =>{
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
    dispatch(createProduct(formData))
  }

  useEffect(() => {
    if(error){
      toast.error(error, {position: "top-center", autoClose: 3000});
      dispatch(removeErrors())
    }
    if(success){
      toast.success("Product Created Succesfully", {position: "top-center", autoClose: 3000});
      dispatch(removeSuccess())
      setName("")
      setPrice("")
      setDescription("")
      setCategory("")
      setStock("")
      setImage([])
      setImagePreview([])
    }
  },[error, success, dispatch])

  return (
    <>
    <PageTitle title="Create Product" />
    <Navbar />
    <div className="create-product-container">
      <h1 className="form-title">Create Product</h1>
      <form className="product-form" onSubmit={createProductSubmit}>
        <input type="text" name='name' className="form-input" placeholder='Enter Product Name' required value={name} onChange={(e)=>setName(e.target.value)}/>
        <input type="number" name='price' className="form-input" placeholder='Enter Product Price' required value={price} onChange={(e)=>setPrice(e.target.value)}/>
        <input type="text" name='description' className="form-input" placeholder='Enter Product Description' required value={description} onChange={(e)=>setDescription(e.target.value)}/>
        <select name='category' className="form-select" required value={category} onChange={(e)=>setCategory(e.target.value)}>
          <option value="">Choose A Category</option>
          {categories.map((category)=>(
            <option value={category} key={category}> {category} </option>
          ))}
        </select>
        <input type="number" name='stock' className="form-input" placeholder='Enter Product Stock' required value={stock} onChange={(e)=>setStock(e.target.value)}/>
        <div className="file-input-container">
          <input type="file" name='image' className='form-input-file' accept='image/*' onChange={createProductImage} multiple/>
        </div>
        <div className="image-preview-container">
          {imagePreview.map((image, index)=>(<img src={image} alt="Product Preview" className='image-preview' key={index} />))}
        </div>
        <button className="submit-btn">{loading ? "Creating...." : "Create Product"}</button>
      </form>
    </div>
    <Footer />
    </>
  )
}

export default CreateProduct
