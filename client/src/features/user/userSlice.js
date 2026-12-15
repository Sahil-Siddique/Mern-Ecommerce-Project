import {createSlice, createAsyncThunk} from '@reduxjs/toolkit'
import axios from 'axios'

// Register User
export const register = createAsyncThunk(
  'user/register',
  async (userData, { rejectWithValue }) => {
    try {
      const { data } = await axios.post(
        '/api/v1/register',
        userData
      );
      return data;
      
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Registration failed. Please try again later"
      );
    }
  }
);

// Login User
export const login = createAsyncThunk('user/login', async ({email, password}, {rejectWithValue}) => {
  try{
    const {data} = await axios.post('/api/v1/login', {email, password});
    return data;
  } 
  catch(error){
    return rejectWithValue(error.response?.data || "Login failed. Please try again later");
  }
});

// Load User
export const loadUser = createAsyncThunk('user/loadUser', async (_, {rejectWithValue}) => {
  try {
    const {data} = await axios.get('/api/v1/profile');
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data || "Failed to load user data");
  }
});

// LogOut User
export const logout = createAsyncThunk('user/logout', async (_, {rejectWithValue}) => {
  try {
    const {data} = await axios.get('/api/v1/logout', {withCredentials: true});
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data || "Logout failed");
  }
});

// Update Profile
export const updateProfile = createAsyncThunk('user/updateProfile', async (userData, {rejectWithValue}) => {
  try {
    const {data} = await axios.put('/api/v1/profile/update', userData);
    return data;
  } catch (error) {
    console.log(error.response?.data);
    return rejectWithValue(error.response?.data || {message: "Profile update failed, Please try again later"});
  }
});

// Update Profile
export const updatePassword = createAsyncThunk('user/updatePassword', async (userData, {rejectWithValue}) => {
  try {
    const {data} = await axios.put('/api/v1/password/update', userData);
    return data;
  } catch (error) {
    console.log(error.response?.data);
    return rejectWithValue(error.response?.data || "Password update failed, Please try again later");
  }
});

// Forgot Password
export const forgotPassword = createAsyncThunk('user/forgotPassword', async (email, {rejectWithValue}) => {
  try {
    const {data} = await axios.post('/api/v1/password/forgot',email);
    return data;
  } catch (error) {
    console.log(error.response?.data);
    return rejectWithValue(error.response?.data ||{message: "Email sent fail"});
  }
});

// Reset Password
export const resetPassword = createAsyncThunk('user/resetPassword', async ({token, userData}, {rejectWithValue}) => {
  try {
    const {data} = await axios.put(`/api/v1/password/reset/${token}`, userData);
    return data;
  } catch (error) {
    console.log(error.response?.data);
    return rejectWithValue(error.response?.data ||{message: "Password reset failed"});
  }
});

const userSlice = createSlice({
  name: 'user',
  initialState:{
    user: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null,
    loading: false,
    error: null,
    success: false,
    isAuthenticated: localStorage.getItem('isAuthenticated') === 'true',
    message: null
  },
  reducers:{
    removeErrors:(state) =>{
      state.error = null
    },
    removeSuccess: (state) =>{
      state.success = null
    }
  },
  extraReducers:(builder)=>{

    // Register cases
    builder
    .addCase(register.pending, (state)=>{
      state.loading = true;
      state.error = null;
    })
    .addCase(register.fulfilled, (state, action) => {
      state.loading = false;
      state.error = null;
      state.success = action.payload.success;
      state.user = action.payload?.user || null;
      state.isAuthenticated = Boolean(action.payload?.user);

      // Store in localStorage
      localStorage.setItem("user", JSON.stringify(state.user));
      localStorage.setItem('isAuthenticated', JSON.stringify(state.isAuthenticated))
    })
    .addCase(register.rejected, (state, action)=>{
      state.loading = false;
      state.error = action.payload?.message || "Registration failed. Please try again later";
      state.success = false;
      state.user = null;
      state.isAuthenticated = false;
      console.log("Registration failed");
    })

    // Login cases
    builder
    .addCase(login.pending, (state)=>{
      state.loading = true;
      state.error = null;
    })
    .addCase(login.fulfilled, (state, action) => {
      state.loading = false;
      state.error = null;
      state.success = action.payload.success;
      state.user = action.payload?.user || null;
      state.isAuthenticated = Boolean(action.payload?.user);

      // Store in localStorage
      localStorage.setItem("user", JSON.stringify(state.user));
      localStorage.setItem('isAuthenticated', JSON.stringify(state.isAuthenticated))
    })
    .addCase(login.rejected, (state, action)=>{
      state.loading = false;
      state.error = action.payload?.message || "Login failed. Please try again later";
      state.success = false;
      state.user = null;
      state.isAuthenticated = false;
      console.log("Login failed");
    })

    // Load User
    builder
    .addCase(loadUser.pending, (state)=>{
      state.loading = true;
      state.error = null;
    })
    .addCase(loadUser.fulfilled, (state, action) => {
      state.loading = false;
      state.error = null;
      state.user = action.payload?.user || null;
      state.isAuthenticated = Boolean(action.payload?.user);

      // Store in localStorage
      localStorage.setItem("user", JSON.stringify(state.user));
      localStorage.setItem('isAuthenticated', JSON.stringify(state.isAuthenticated))
    })
    .addCase(loadUser.rejected, (state, action)=>{
      state.loading = false;
      state.error = action.payload?.message || "Failed to load user data";
      state.user = null;
      state.isAuthenticated = false;
      if(action.payload?.statusCode===401){
        state.user = null;
        state.isAuthenticated = false;
        localStorage.removeItem('user')
        localStorage.removeItem('isAuthenticated')
      }
    })
    
    // Logout User
    builder
    .addCase(logout.pending, (state)=>{
      state.loading = true;
      state.error = null;
    })
    .addCase(logout.fulfilled, (state, action) => {
      state.loading = false;
      state.error = null;
      state.user = null;
      state.isAuthenticated = false;
      localStorage.removeItem('user')
      localStorage.removeItem('isAuthenticated')
      console.log("User logged out");
    })
    .addCase(logout.rejected, (state, action)=>{
      state.loading = false;
      state.error = action.payload?.message || "Failed to log out";
      console.log("Failed to log out");
    })
    
    // Update Profile
    builder
    .addCase(updateProfile.pending, (state)=>{
      state.loading = true;
      state.error = null;
    })
    .addCase(updateProfile.fulfilled, (state, action) => {
      state.loading = false;
      state.error = null;
      state.user = action.payload?.user || null;
      state.success = action.payload?.success
      state.message = action.payload?.message || "Profile updated successfully";
      console.log("User profile updated");
    })
    .addCase(updateProfile.rejected, (state, action)=>{
      state.loading = false;
      state.error = action.payload?.message || "Profile update failed, Please try again later";
      console.log("Profile update failed");
    })

    // Update Password
    builder
    .addCase(updatePassword.pending, (state)=>{
      state.loading = true;
      state.error = null;
    })
    .addCase(updatePassword.fulfilled, (state, action) => {
      state.loading = false;
      state.error = null;
      state.success = action.payload?.success
      // state.user = action.payload?.user || null;
      state.message = action.payload?.message || "Password updated successfully";
      console.log("User password updated");
    })
    .addCase(updatePassword.rejected, (state, action)=>{
      state.loading = false;
      // state.error = action.payload
      state.error = action.payload?.message || "Password update failed, Please try again later";
      console.log("Password update failed");
    })

    // forgot Password
    builder
    .addCase(forgotPassword.pending, (state)=>{
      state.loading = true;
      state.error = null;
    })
    .addCase(forgotPassword.fulfilled, (state, action) => {
      state.loading = false;
      state.error = null;
      state.success = action.payload?.success
      state.message = action.payload?.message || "Email Successfully sent";
      console.log("Email Successfully sent");
    })
    .addCase(forgotPassword.rejected, (state, action)=>{
      state.loading = false;
      state.error = action.payload?.message || "Email sent failed";
      console.log("Email sent failed");
    })

    // Reset Password
    builder
    .addCase(resetPassword.pending, (state)=>{
      state.loading = true;
      state.error = null;
    })
    .addCase(resetPassword.fulfilled, (state, action) => {
      state.loading = false;
      state.error = null;
      state.success = action.payload?.success
      state.user = null;
      state.isAuthenticated = false;
      console.log("Password successfully reset");
    })
    .addCase(resetPassword.rejected, (state, action)=>{
      state.loading = false;
      state.error = action.payload?.message || "Password reset failed";
      console.log("Password reset failed");
    })

  }

})

export const {removeErrors, removeSuccess} = userSlice.actions;
export default userSlice.reducer;


// export const loadUser = createAsyncThunk('user/loadUser', async (_, {rejectWithValue}) => {
  //   try {
  //     const {data} = await axios.get('/api/v1/profile');
  //     return data;
  //   } catch (error) {
  //     return rejectWithValue(error.response?.data || "Failed to load user data");
  //   }
  // });