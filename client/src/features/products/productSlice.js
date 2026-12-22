import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

// Get All Products
export const getProducts = createAsyncThunk('product/getProducts', async ({ keyword, page = 1, category }, { rejectWithValue }) => {
  try {
    let link = '/api/v1/products?page=' + page
    if (category) {
      link += `&category=${category}`
    }
    if (keyword) {
      link += `&keyword=${keyword}`
    }
    // const link = keyword ? `/api/v1/products?keyword=${encodeURIComponent(keyword)}&page=${page}` : `/api/v1/products?page=${page}`;
    const response = await axios.get(link)
    return response.data
  } catch (error) {
    return rejectWithValue(error.response?.data || 'An error occurred')
  }
})

// Product Details
export const getProductDeatails = createAsyncThunk('product/getProductDeatails', async (id, { rejectWithValue }) => {
  try {
    const response = await axios.get(`/api/v1/product/${id}`)
    return response.data
  } catch (error) {
    return rejectWithValue(error.response?.data || 'An error occurred')
  }
})

// Submit Review
export const createReview = createAsyncThunk('product/createReview', async ({ rating, comment, productId }, { rejectWithValue }) => {
  try {
    const { data } = await axios.put(`/api/v1/review`, { rating, comment, productId })
    return data
  } catch (error) {
    return rejectWithValue(error.response?.data || 'An error occurred')
  }
})

const productSlice = createSlice({
  name: 'product',

  initialState: {
    products: [],
    productCount: 0,
    loading: false,
    error: null,
    product: null,
    resultPerPage: 4,
    totalPages: 0,
    reviewSuccess: false,
    reviewLoading: false,
  },

  reducers: {
    removeErrors: (state) => {
      state.error = null
    },
    removeSuccess: (state) => {
      state.reviewSuccess = false
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(getProducts.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(getProducts.fulfilled, (state, action) => {
        console.log('Fulfilled action payload', action.payload)
        state.loading = false
        state.error = null
        state.products = action.payload.products
        state.productCount = action.payload.productCount
        state.totalPages = action.payload.totalPages
      })
      .addCase(getProducts.rejected, (state, action) => {
        console.log('Rejected action payload', action.payload)
        state.loading = false
        state.error = action.payload || 'Something went wrong'
        state.products = []
      }),

    builder
      .addCase(getProductDeatails.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(getProductDeatails.fulfilled, (state, action) => {
        console.log('Fulfilled action payload', action.payload)
        state.loading = false
        state.error = null
        state.product = action.payload.product
        state.productCount = action.payload.productCount
        state.resultPerPage = action.payload.resultPerPage
        state.totalPages = action.payload.totalPages
      })
      .addCase(getProductDeatails.rejected, (state, action) => {
        console.log('Rejected action payload', action.payload)
        state.loading = false
        state.error = action.payload || 'Something went wrong'
      }),

    builder
      .addCase(createReview.pending, (state) => {
        state.reviewLoading = true
        state.error = null
        state.reviewSuccess = false;
      })
      .addCase(createReview.fulfilled, (state) => {
        state.reviewLoading = false
        state.reviewSuccess = true
      })
      .addCase(createReview.rejected, (state, action) => {
        state.reviewLoading = false
        state.error = action.payload || 'Something went wrong'
      })  
  },
})

export const { removeErrors, removeSuccess } = productSlice.actions

export default productSlice.reducer
