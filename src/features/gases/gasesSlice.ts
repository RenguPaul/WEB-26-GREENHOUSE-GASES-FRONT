import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import { GREENHOUSE_GASES_MOCK } from '../../data/mock';
import type { GreenhouseGas } from '../../types/greenhouse';
import { greenhouseApi } from '../../shared/api/generated/greenhouseApi';

interface CatalogFilters { name?: string; concentration?: number; }

export interface GasItem extends GreenhouseGas {
  is_creator?: number;
}

interface GasesState {
  feed: GasItem[];
  catalog: GasItem[];
  loading: boolean;
  error: string | null;
  source: 'backend' | 'mock' | null;
  refreshVersion: number;
}

const initialState: GasesState = {
  feed: [], catalog: [], loading: false, error: null, source: null, refreshVersion: 0,
};

const fromFeed = (items: any[]): GasItem[] => items.map((gas) => ({
  ...gas,
  is_liked: Boolean(gas.is_liked),
  is_creator: 0,
  published_at: gas.published_at ?? '',
  image_url: gas.image_url || '/static/media/default-greenhouse.jpg',
  video_url: gas.video_url || '/static/media/default-greenhouse.mp4',
}));

const fromCatalog = (items: any[]): GasItem[] => items.map((gas) => ({
  ...gas,
  is_liked: false,
  likes_count: Number(gas.likes_count ?? 0),
  is_creator: Number(gas.is_creator ?? 0),
  published_at: gas.published_at ?? '',
  image_url: gas.image_url || '/static/media/default-greenhouse.jpg',
  video_url: gas.video_url || '/static/media/default-greenhouse.mp4',
}));

const matchesName = (gas: GasItem, name?: string) =>
  !name || `${gas.name} ${gas.formula ?? ''}`.toLowerCase().includes(name.trim().toLowerCase());

const mockFiltered = (filters: CatalogFilters): GasItem[] => GREENHOUSE_GASES_MOCK
  .filter((gas) => {
    const nameOk = matchesName(gas as GasItem, filters.name);
    const concentrationOk =
    filters.concentration === undefined ||
    (gas.concentration_ppm !== null &&
     gas.concentration_ppm <= filters.concentration);
    return nameOk && concentrationOk;
  })
  .map((gas) => ({ ...gas, is_creator: 0 }));

export const loadFeed = createAsyncThunk<GasItem[], void, { state: RootState; rejectValue: string }>(
  'gases/loadFeed', async (_, api) => {
    try {
      const result = await greenhouseApi.getPublishedGreenhouseGases();
      api.dispatch(setBackendMode());
      return fromFeed(result);
    } catch (error) {
      if (!api.getState().auth.user) {
        api.dispatch(setMockMode());
        return fromFeed(GREENHOUSE_GASES_MOCK);
      }
      return api.rejectWithValue(error instanceof Error ? error.message : 'Не удалось загрузить ленту');
    }
  },
);

export const loadCatalog = createAsyncThunk<GasItem[], CatalogFilters, { state: RootState; rejectValue: string }>(
  'gases/loadCatalog', async (filters, api) => {
    try {
      // The Lab 4 backend accepts `concentration` as an upper bound (ppm <= value).
      // Name filtering is applied to the returned list because the original Lab 4 API has no `name` query.
      const result = await greenhouseApi.getGreenhouseGases({ concentration: filters.concentration });
      api.dispatch(setBackendMode());
      return fromCatalog(result).filter((gas) => matchesName(gas, filters.name));
    } catch (error) {
      if (!api.getState().auth.user) {
        api.dispatch(setMockMode());
        return mockFiltered(filters);
      }
      return api.rejectWithValue(error instanceof Error ? error.message : 'Не удалось загрузить каталог');
    }
  },
);

export const toggleGasLike = createAsyncThunk<{ id: number; liked: boolean; likes: number }, { id: number; liked: boolean }, { rejectValue: string }>(
  'gases/toggleLike', async ({ id, liked }, api) => {
    try {
      const result = await greenhouseApi.likeGreenhouseGas(id, liked ? 0 : 1);
      return { id, liked: !liked, likes: result.likes_count };
    } catch (error) {
      return api.rejectWithValue(error instanceof Error ? error.message : 'Не удалось поставить лайк');
    }
  },
);

export const removeGas = createAsyncThunk<number, number, { rejectValue: string }>(
  'gases/remove', async (id, api) => {
    try {
      await greenhouseApi.deleteGreenhouseGas(id);
      return id;
    } catch (error) {
      return api.rejectWithValue(error instanceof Error ? error.message : 'Не удалось удалить запись');
    }
  },
);

export const createAndPublishGas = createAsyncThunk<GasItem, FormData, { rejectValue: string }>(
  'gases/createAndPublish', async (formData, api) => {
    try {
      const draft = await greenhouseApi.createGreenhouseGas(formData);
      await greenhouseApi.publishGreenhouseGas(draft.id);
      const list = await greenhouseApi.getGreenhouseGases();
      const item = list.find((gas) => gas.id === draft.id);
      if (!item) throw new Error('Запись создана, но не появилась в каталоге. Обновите страницу.');
      return fromCatalog([item])[0];
    } catch (error) {
      return api.rejectWithValue(error instanceof Error ? error.message : 'Не удалось создать запись');
    }
  },
);

const gasesSlice = createSlice({
  name: 'gases',
  initialState,
  reducers: {
    setMockMode(state) { state.source = 'mock'; },
    setBackendMode(state) { state.source = 'backend'; },
    clearGases(state) {
      state.feed = [];
      state.catalog = [];
      state.source = null;
      state.error = null;
      state.refreshVersion += 1;
    },
  },
  extraReducers: (builder) => {
    const pending = (state: GasesState) => { state.loading = true; state.error = null; };
    const rejected = (state: GasesState, action: any) => {
      state.loading = false;
      state.error = action.payload ?? action.error.message ?? 'Ошибка запроса';
    };

    builder
      .addCase(loadFeed.pending, pending)
      .addCase(loadFeed.fulfilled, (state, action) => {
        state.loading = false;
        state.feed = action.payload;
        if (!state.source) state.source = 'backend';
      })
      .addCase(loadFeed.rejected, rejected)
      .addCase(loadCatalog.pending, pending)
      .addCase(loadCatalog.fulfilled, (state, action) => {
        state.loading = false;
        state.catalog = action.payload;
        if (!state.source) state.source = 'backend';
      })
      .addCase(loadCatalog.rejected, rejected)
      .addCase(toggleGasLike.pending, pending)
      .addCase(toggleGasLike.fulfilled, (state, action) => {
        state.loading = false;
        state.feed = state.feed.map((gas) => gas.id === action.payload.id
          ? { ...gas, is_liked: action.payload.liked, likes_count: action.payload.likes }
          : gas);
      })
      .addCase(toggleGasLike.rejected, rejected)
      .addCase(removeGas.pending, pending)
      .addCase(removeGas.fulfilled, (state, action) => {
        state.loading = false;
        state.catalog = state.catalog.filter((gas) => gas.id !== action.payload);
        state.feed = state.feed.filter((gas) => gas.id !== action.payload);
      })
      .addCase(removeGas.rejected, rejected)
      .addCase(createAndPublishGas.pending, pending)
      .addCase(createAndPublishGas.fulfilled, (state, action) => {
        state.loading = false;
        state.catalog = [action.payload, ...state.catalog];
      })
      .addCase(createAndPublishGas.rejected, rejected);
  },
});

export const { setMockMode, setBackendMode, clearGases } = gasesSlice.actions;
export default gasesSlice.reducer;
