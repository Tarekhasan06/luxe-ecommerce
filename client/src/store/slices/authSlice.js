import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authApi } from '../../api/authApi';

const storedUser = (() => {
  try {
    const raw = localStorage.getItem('luxe_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
})();

export const login = createAsyncThunk('auth/login', async (data, { rejectWithValue }) => {
  try {
    return await authApi.login(data);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const register = createAsyncThunk('auth/register', async (data, { rejectWithValue }) => {
  try {
    return await authApi.register(data);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const fetchMe = createAsyncThunk('auth/fetchMe', async (_, { rejectWithValue }) => {
  try {
    return await authApi.getMe();
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const logoutThunk = createAsyncThunk('auth/logout', async () => {
  await authApi.logout();
});

export const updateProfile = createAsyncThunk('auth/updateProfile', async (data, { rejectWithValue }) => {
  try {
    return await authApi.updateProfile(data);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const persistAuth = (token, user) => {
  if (token) localStorage.setItem('luxe_token', token);
  if (user) localStorage.setItem('luxe_user', JSON.stringify(user));
};

const clearAuth = () => {
  localStorage.removeItem('luxe_token');
  localStorage.removeItem('luxe_user');
};

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: storedUser,
    token: localStorage.getItem('luxe_token') || null,
    status: 'idle',
    error: null,
    initialized: false,
  },
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
    markInitialized: (state) => {
      state.initialized = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.token = action.payload.token;
        persistAuth(action.payload.token, action.payload.user);
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(register.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.token = action.payload.token;
        persistAuth(action.payload.token, action.payload.user);
      })
      .addCase(register.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(fetchMe.pending, (state) => {
        state.initialized = false;
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.initialized = true;
        persistAuth(null, action.payload.user);
      })
      .addCase(fetchMe.rejected, (state) => {
        state.user = null;
        state.token = null;
        state.initialized = true;
        clearAuth();
      })
      .addCase(logoutThunk.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        clearAuth();
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.user = action.payload.user;
        persistAuth(null, action.payload.user);
      });
  },
});

export const { clearAuthError, markInitialized } = authSlice.actions;
export default authSlice.reducer;
