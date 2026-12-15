import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const getProducts = createAsyncThunk(
  "product/getProducts",
  async ({keyword, page=1, category}, { rejectWithValue }) => {
    try {
      let link = '/api/v1/products?page='+page
      if(category){
        link += `&category=${category}`;
      }
      if(keyword){
        link += `&keyword=${keyword}`;
      }
      // const link = keyword ? `/api/v1/products?keyword=${encodeURIComponent(keyword)}&page=${page}` : `/api/v1/products?page=${page}`;
      const response = await axios.get(link);
      return response.data;
    } 
    catch (error) {
      return rejectWithValue(
        error.response?.data || "An error occurred"
      );
    }
  }
);

// Product Details
export const getProductDeatails = createAsyncThunk(
  "product/getProductDeatails",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/api/v1/product/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "An error occurred"
      );
    }
    
});


const productSlice = createSlice({
  name: "product",

  initialState: {
    products: [],
    productCount: 0,
    loading: false,
    error: null,
    product: null,
    resultPerPage:4,
    totalPages:0,
  },

  reducers: {
    removeErrors: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(getProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(getProducts.fulfilled, (state, action) => {
        console.log('Fulfilled action payload', action.payload);
        state.loading = false;
        state.error = null;
        state.products = action.payload.products;
        state.productCount = action.payload.productCount;
        state.totalPages = action.payload.totalPages
      })

      .addCase(getProducts.rejected, (state, action) => {
        console.log('Rejected action payload', action.payload);
        state.loading = false;
        state.error = action.payload || "Something went wrong";
        state.products = []
      });
    
    builder
      .addCase(getProductDeatails.pending, (state) => {
      state.loading =true;
      state.error = null;
      })  

      .addCase(getProductDeatails.fulfilled, (state, action) => {
        console.log('Fulfilled action payload', action.payload);
        state.loading = false;
        state.error = null;
        state.product = action.payload.product;
        state.productCount = action.payload.productCount;
        state.resultPerPage = action.payload.resultPerPage;
        state.totalPages = action.payload.totalPages;
      })

      .addCase(getProductDeatails.rejected, (state, action) => {
        console.log('Rejected action payload', action.payload);
        state.loading = false;
        state.error = action.payload || "Something went wrong";
      });

  },
});

export const { removeErrors } = productSlice.actions;

export default productSlice.reducer;
