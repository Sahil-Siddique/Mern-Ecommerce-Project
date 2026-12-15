import { useEffect, React} from 'react'
import Footer from '../components/Footer.jsx'
import '../pageStyles/Home.css'
import Navbar from '../components/Navbar.jsx'
import ImageSlider from '../components/ImageSlider.jsx'
import Product from '../components/Product.jsx'
import PageTitle from '../components/PageTitle.jsx'
import {useSelector, useDispatch} from 'react-redux'
import { getProducts } from '../features/products/productSlice.js'
import Loader from '../components/Loader.jsx'
import { toast } from 'react-toastify';
import { removeErrors } from '../features/products/productSlice.js';

function Home() {
  const {loading,error, products, productCount} = useSelector((state) => state.product);
  const dispatch = useDispatch()
  useEffect(() => {
    dispatch(getProducts({keyword:""}))
  },[dispatch])
  useEffect(() => {
    if(error){
      toast.error(error.message, {position: "top-center", autoClose: 3000});
      dispatch(removeErrors())
    }
  },[error, dispatch])

  return (
    <>
      {loading ? (<Loader />) :
        <>
          <PageTitle title="Home-My Website" />
          <Navbar />
          <ImageSlider />

          <div className="home-container">
            <h2 className="home-heading">Trending Now</h2>
            <div className="home-product-container">
              {products.map((product, index) => (
                <Product key={index} product={product} />
              ))}
            </div>
          </div>

          <Footer />
        </>
      }  
    </>
  )
}

export default Home
