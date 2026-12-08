import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { wishlistApi } from '../../api/cartApi';
import toast from 'react-hot-toast';

export const fetchWishlist = createAsyncThunk('wishlist/fetch', async (_, { rejectWithValue }) => {
  try {
    const data = await wishlistApi.get();
    return data.wishlist;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const toggleWishlist = createAsyncThunk(
  'wishlist/toggle',
  async ({ productId, isInWishlist }, { rejectWithValue }) => {
    try {
      if (isInWishlist) {
        const data = await wishlistApi.remove(productId);
        toast.success('Removed from wishlist');
        return data.wishlist;
      } else {
        const data = await wishlistApi.add(productId);
        toast.success('Added to wishlist');
        return data.wishlist;
      }
    } catch (err) {
      toast.error(err.message);
      return rejectWithValue(err.message);
    }
  }
);

export const moveWishlistItemToCart = createAsyncThunk(
  'wishlist/moveToCart',
  async (productId, { rejectWithValue }) => {
    try {
      const data = await wishlistApi.moveToCart(productId);
      toast.success('Moved to cart');
      return data;
    } catch (err) {
      toast.error(err.message);
      return rejectWithValue(err.message);
    }
  }
);

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: { items: [], status: 'idle' },
  reducers: {
    resetWishlist: (state) => {
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.items = action.payload;
        state.status = 'succeeded';
      })
      .addCase(toggleWishlist.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(moveWishlistItemToCart.fulfilled, (state, action) => {
        state.items = action.payload.wishlist;
      });
  },
});

export const { resetWishlist } = wishlistSlice.actions;
export const selectIsInWishlist = (productId) => (state) =>
  state.wishlist.items.some((p) => p._id === productId);

export default wishlistSlice.reducer;
