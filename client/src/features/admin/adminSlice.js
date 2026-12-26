import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

// Featch All Products
export const fetchAdminProducts = createAsyncThunk('admin/fetchAdminProducts', async (_, { rejectWithValue }) => {
   try{
    const {data} = await axios.get('/api/v1/admin/products')
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data || 'Error while feching the products')
  }
})

// Create Product
export const createProduct = createAsyncThunk('admin/createProduct', async (productData, { rejectWithValue }) => {
  try{
   const {data} = await axios.post('/api/v1/admin/product/create', productData)
   return data;
 } catch (error) {
   return rejectWithValue(error.response?.data || 'Error while creating the product')
 }
})

// Update Product
export const updateProduct = createAsyncThunk('admin/updateProduct', async ({id, formData}, { rejectWithValue }) => {
  try{
   const {data} = await axios.put(`/api/v1/admin/product/${id}`, formData)
   return data;
 } catch (error) {
   return rejectWithValue(error.response?.data || 'Error while updating the product')
 }
})

// Delete Product
export const deleteProduct = createAsyncThunk('admin/deleteProduct', async (productId, { rejectWithValue }) => {
  try{
    const {data} = await axios.delete(`/api/v1/admin/product/${productId}`)
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data || 'Error while deleting the product')
  }
})

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    products: [],
    product: {},
    success: false,
    loading: false,
    error: null,
    deleting: {}
  },
  reducers: {
    removeErrors: (state) => {
      state.error = null
    },
    removeSuccess: (state) => {
      state.success = false
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminProducts.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchAdminProducts.fulfilled, (state, action) => {
        state.loading = false
        state.products = action.payload.products
      })
      .addCase(fetchAdminProducts.rejected, (state, action) => {
        state.loading = false
        state.products = []
        state.error = action.payload || 'Error while feching the products'
      })
    builder
      .addCase(createProduct.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.loading = false
        state.products.push(action.payload.product)
        state.success = action.payload.success
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.loading = false
        state.products = []
        state.error = action.payload || 'Error while creating the product'
      })  
    builder
      .addCase(updateProduct.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.loading = false
        state.success = action.payload.success
        state.product = action.payload.product
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload || 'Error while updating the product'
      }) 
    builder
      .addCase(deleteProduct.pending, (state, action) => {
        const productId = action.meta.arg
        state.deleting[productId] = true;
        state.error = null
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        const productId = action.payload.product._id
        state.deleting[productId] = true;
        state.products = state.products.filter( product => product._id !== productId)
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        const productId = action.meta.arg
        state.deleting[productId] = false;
        state.error = action.payload?.message || 'Error while deleting the product'
      })     
  },
})

export const { removeErrors, removeSuccess } = adminSlice.actions

export default adminSlice.reducer
