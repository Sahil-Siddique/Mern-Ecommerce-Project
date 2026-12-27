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


// Fetch All Users
export const fetchUsers = createAsyncThunk('admin/fetchUsers', async (_, { rejectWithValue }) => {
  try{
    const {data} = await axios.get("/api/v1/admin/users")
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data || 'Failed to fetch Users.')
  }
})

// Get single user
export const getSingleUser = createAsyncThunk('admin/getSingleUser', async (id, { rejectWithValue }) => {
  try{
    const {data} = await axios.get(`/api/v1/admin/user/${id}`)
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data || 'Failed to fetch single User.')
  }
})

// Update user role
export const updateUserRole = createAsyncThunk('admin/updateUserRole', async ({userId, role}, { rejectWithValue }) => {
  try{
    const {data} = await axios.put(`/api/v1/admin/user/${userId}`, {role})
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data || 'Failed to update user role.')
  }
})

// delete user
export const deleteUser = createAsyncThunk('admin/deleteUser', async (userId, { rejectWithValue }) => {
  try{
    const {data} = await axios.delete(`/api/v1/admin/user/${userId}`)
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data || 'Error while deleting User.')
  }
})


const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    success: false,
    loading: false,
    error: null,
    deleting: {},
    products: [],
    product: {},
    users: [],
    user: {},
    message: null,
  },
  reducers: {
    removeErrors: (state) => {
      state.error = null
    },
    removeSuccess: (state) => {
      state.success = false
    },
    clearMessage: (state) => {
      state.message = null
    }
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
        state.error = action.payload?.message || 'Error while feching the products'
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
        state.error = action.payload?.message || 'Error while creating the product'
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
        state.error = action.payload?.message || 'Error while updating the product'
      }) 
    builder
      .addCase(deleteProduct.pending, (state, action) => {
        const productId = action.meta.arg
        state.deleting[productId] = true;
        state.error = null
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        const productId = action.payload.product._id
        state.deleting[productId] = false;
        state.products = state.products.filter( product => product._id !== productId)
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        const productId = action.meta.arg
        state.deleting[productId] = false;
        state.error = action.payload?.message || 'Error while deleting the product'
      }) 

    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false
        state.users = action.payload.users
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload?.message || 'Failed to fetch Users.'
      })
    builder
      .addCase(getSingleUser.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(getSingleUser.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload.user
      })
      .addCase(getSingleUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload?.message || 'Failed to fetch Single User.'
      }) 
    builder
      .addCase(updateUserRole.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(updateUserRole.fulfilled, (state, action) => {
        state.loading = false
        state.success = action.payload.success
        state.user = action.payload.user
      })
      .addCase(updateUserRole.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload?.message || 'Failed to update user role.'
      }) 
    builder
      .addCase(deleteUser.pending, (state, action) => {
        state.deleting[action.meta.arg] = true
        state.error = null
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        const userId = action.payload.user._id
        state.deleting[userId] = false
        state.users = state.users.filter(user => user._id !== userId)
        state.message = action.payload.message
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.deleting[action.meta.arg] = false
        state.error = action.payload?.message || 'User deletion Failed.'
      }) 


  },
})

export const { removeErrors, removeSuccess, clearMessage } = adminSlice.actions

export default adminSlice.reducer
