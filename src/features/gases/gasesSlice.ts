import {
  createAsyncThunk,
  createSlice,
} from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';
import { GREENHOUSE_GASES_MOCK } from '../../data/mock';
import type { GreenhouseGas } from '../../types/greenhouse';

import {
  greenhouseApi,
  type GasListItem,
  type GasFeedItem,
  type GasPublishData,
} from '../../shared/api/generated/greenhouseApi';

interface CatalogFilters {
  name?: string;
  concentration?: number;
}

// API может вернуть is_liked как boolean или number.
type RawGas = Omit<
  Partial<GasListItem & GasFeedItem & GreenhouseGas>,
  'is_liked'
> &
  Pick<GreenhouseGas, 'id' | 'name'> & {
    is_liked?: number | boolean;
  };

export interface GasItem extends GreenhouseGas {
  is_creator: number;
}

interface GasesState {
  feed: GasItem[];
  catalog: GasItem[];

  feedLoading: boolean;
  catalogLoading: boolean;
  likeLoading: boolean;
  deleteLoading: boolean;
  createLoading: boolean;

  feedError: string | null;
  catalogError: string | null;
  actionError: string | null;

  source: 'backend' | 'mock' | null;
  refreshVersion: number;
}

const initialState: GasesState = {
  feed: [],
  catalog: [],

  feedLoading: false,
  catalogLoading: false,
  likeLoading: false,
  deleteLoading: false,
  createLoading: false,

  feedError: null,
  catalogError: null,
  actionError: null,

  source: null,
  refreshVersion: 0,
};

// GitHub Pages работает только с демонстрационными данными.
const IS_PAGES_DEMO = import.meta.env.MODE === 'pages';

function normalizeGas(
  gas: RawGas,
  isFeed: boolean,
): GasItem {
  return {
    id: gas.id,
    name: gas.name,
    formula: gas.formula ?? null,
    short_description: gas.short_description ?? null,
    concentration_ppm: gas.concentration_ppm ?? null,
    global_warming_potential_100y:
      gas.global_warming_potential_100y ?? null,
    temperature_change_c: gas.temperature_change_c ?? null,

    image_url:
      gas.image_url || '/static/media/default-greenhouse.jpg',

    video_url:
      gas.video_url || '/static/media/default-greenhouse.mp4',

    likes_count: Number(gas.likes_count ?? 0),
    is_liked: isFeed ? Boolean(gas.is_liked) : false,
    published_at: gas.published_at ?? '',
    is_creator: Number(gas.is_creator ?? 0),
  };
}

function fromFeed(items: RawGas[]): GasItem[] {
  return items.map((gas) => normalizeGas(gas, true));
}

function fromCatalog(items: RawGas[]): GasItem[] {
  return items.map((gas) => normalizeGas(gas, false));
}

function matchesName(
  gas: Pick<GasItem, 'name' | 'formula'>,
  name?: string,
): boolean {
  if (!name?.trim()) {
    return true;
  }

  return `${gas.name} ${gas.formula ?? ''}`
    .toLowerCase()
    .includes(name.trim().toLowerCase());
}

function mockFiltered(filters: CatalogFilters): GasItem[] {
  return GREENHOUSE_GASES_MOCK
    .filter((gas) => {
      const nameOk = matchesName(gas, filters.name);

      const concentrationOk =
        filters.concentration === undefined ||
        (gas.concentration_ppm !== null &&
          gas.concentration_ppm <= filters.concentration);

      return nameOk && concentrationOk;
    })
    .map((gas) => normalizeGas(gas, false));
}

function getErrorMessage(
  error: unknown,
  fallback: string,
): string {
  return error instanceof Error ? error.message : fallback;
}

// Загрузка ленты.
export const loadFeed = createAsyncThunk<
  GasItem[],
  void,
  {
    state: RootState;
    rejectValue: string;
  }
>(
  'gases/loadFeed',
  async (_, api) => {
    // На GitHub Pages backend недоступен — используем mock.
    if (IS_PAGES_DEMO) {
      api.dispatch(setMockMode());
      return fromFeed(GREENHOUSE_GASES_MOCK);
    }

    try {
      const result =
        await greenhouseApi.getPublishedGreenhouseGases();

      api.dispatch(setBackendMode());

      return fromFeed(result);
    } catch (error) {
      // Для гостевого режима сохраняем демонстрационные данные.
      if (!api.getState().auth.user) {
        api.dispatch(setMockMode());

        return fromFeed(GREENHOUSE_GASES_MOCK);
      }

      return api.rejectWithValue(
        getErrorMessage(error, 'Не удалось загрузить ленту'),
      );
    }
  },
);

// Загрузка каталога с фильтрами.
export const loadCatalog = createAsyncThunk<
  GasItem[],
  CatalogFilters,
  {
    state: RootState;
    rejectValue: string;
  }
>(
  'gases/loadCatalog',
  async (filters, api) => {
    // На GitHub Pages фильтруем демонстрационные данные.
    if (IS_PAGES_DEMO) {
      api.dispatch(setMockMode());
      return mockFiltered(filters);
    }

    try {
      const result = await greenhouseApi.getGreenhouseGases({
        concentration: filters.concentration,
      });

      api.dispatch(setBackendMode());

      return fromCatalog(result).filter((gas) =>
        matchesName(gas, filters.name),
      );
    } catch (error) {
      if (!api.getState().auth.user) {
        api.dispatch(setMockMode());

        return mockFiltered(filters);
      }

      return api.rejectWithValue(
        getErrorMessage(error, 'Не удалось загрузить каталог'),
      );
    }
  },
);

// Добавление или снятие лайка.
export const toggleGasLike = createAsyncThunk<
  {
    id: number;
    liked: boolean;
    likes: number;
  },
  {
    id: number;
    liked: boolean;
  },
  {
    state: RootState;
    rejectValue: string;
  }
>(
  'gases/toggleLike',
  async ({ id, liked }, api) => {
    // В демонстрационном режиме изменяем только Redux-состояние.
    if (api.getState().gases.source === 'mock') {
      const gas = api.getState().gases.feed.find(
        (item) => item.id === id,
      );

      return {
        id,
        liked: !liked,
        likes: Math.max(
          0,
          (gas?.likes_count ?? 0) + (liked ? -1 : 1),
        ),
      };
    }

    try {
      const result = await greenhouseApi.likeGreenhouseGas(
        id,
        liked ? 0 : 1,
      );

      return {
        id,
        liked: !liked,
        likes: result.likes_count,
      };
    } catch (error) {
      return api.rejectWithValue(
        getErrorMessage(error, 'Не удалось изменить лайк'),
      );
    }
  },
);

// Удаление записи.
export const removeGas = createAsyncThunk<
  number,
  number,
  {
    rejectValue: string;
  }
>(
  'gases/remove',
  async (id, api) => {
    if ((api.getState() as { gases: { source: string } }).gases.source === 'mock') {
      return id;
    }

    try {
      await greenhouseApi.deleteGreenhouseGas(id);

      return id;
    } catch (error) {
      return api.rejectWithValue(
        getErrorMessage(error, 'Не удалось удалить запись'),
      );
    }
  },
);

// Создание черновика и его публикация.
export const createAndPublishGas = createAsyncThunk<
  GasItem,
  {
    formData: FormData;
    publishData: GasPublishData;
  },
  {
    rejectValue: string;
  }
>(
  'gases/createAndPublish',
  async ({ formData, publishData }, api) => {
    try {
      const draft =
        await greenhouseApi.createGreenhouseGas(formData);

      await greenhouseApi.publishGreenhouseGas(
        draft.id,
        publishData,
      );

      const list = await greenhouseApi.getGreenhouseGases();

      const createdGas = list.find(
        (gas) => gas.id === draft.id,
      );

      if (!createdGas) {
        throw new Error(
          'Запись создана, но не появилась в каталоге.',
        );
      }

      return fromCatalog([createdGas])[0];
    } catch (error) {
      return api.rejectWithValue(
        getErrorMessage(error, 'Не удалось создать запись'),
      );
    }
  },
);

const gasesSlice = createSlice({
  name: 'gases',
  initialState,

  reducers: {
    setMockMode(state) {
      state.source = 'mock';
    },

    setBackendMode(state) {
      state.source = 'backend';
    },

    clearGases(state) {
      state.feed = [];
      state.catalog = [];

      state.feedError = null;
      state.catalogError = null;
      state.actionError = null;

      state.source = null;
      state.refreshVersion += 1;
    },
  },

  extraReducers: (builder) => {
    builder
      // Лента.
      .addCase(loadFeed.pending, (state) => {
        state.feedLoading = true;
        state.feedError = null;
      })
      .addCase(loadFeed.fulfilled, (state, action) => {
        state.feedLoading = false;
        state.feed = action.payload;
      })
      .addCase(loadFeed.rejected, (state, action) => {
        state.feedLoading = false;
        state.feedError =
          action.payload ?? 'Не удалось загрузить ленту';
      })

      // Каталог.
      .addCase(loadCatalog.pending, (state) => {
        state.catalogLoading = true;
        state.catalogError = null;
      })
      .addCase(loadCatalog.fulfilled, (state, action) => {
        state.catalogLoading = false;
        state.catalog = action.payload;
      })
      .addCase(loadCatalog.rejected, (state, action) => {
        state.catalogLoading = false;
        state.catalogError =
          action.payload ?? 'Не удалось загрузить каталог';
      })

      // Лайки.
      .addCase(toggleGasLike.pending, (state) => {
        state.likeLoading = true;
        state.actionError = null;
      })
      .addCase(toggleGasLike.fulfilled, (state, action) => {
        state.likeLoading = false;

        const updateLike = (gas: GasItem): GasItem =>
          gas.id === action.payload.id
            ? {
                ...gas,
                is_liked: action.payload.liked,
                likes_count: action.payload.likes,
              }
            : gas;

        state.feed = state.feed.map(updateLike);
        state.catalog = state.catalog.map(updateLike);
      })
      .addCase(toggleGasLike.rejected, (state, action) => {
        state.likeLoading = false;
        state.actionError =
          action.payload ?? 'Не удалось изменить лайк';
      })

      // Удаление.
      .addCase(removeGas.pending, (state) => {
        state.deleteLoading = true;
        state.catalogError = null;
      })
      .addCase(removeGas.fulfilled, (state, action) => {
        state.deleteLoading = false;

        state.catalog = state.catalog.filter(
          (gas) => gas.id !== action.payload,
        );

        state.feed = state.feed.filter(
          (gas) => gas.id !== action.payload,
        );
      })
      .addCase(removeGas.rejected, (state, action) => {
        state.deleteLoading = false;
        state.catalogError =
          action.payload ?? 'Не удалось удалить запись';
      })

      // Создание и публикация.
      .addCase(createAndPublishGas.pending, (state) => {
        state.createLoading = true;
        state.actionError = null;
      })
      .addCase(createAndPublishGas.fulfilled, (state, action) => {
        state.createLoading = false;

        state.catalog = [
          action.payload,
          ...state.catalog,
        ];

        state.source = 'backend';
      })
      .addCase(createAndPublishGas.rejected, (state, action) => {
        state.createLoading = false;
        state.actionError =
          action.payload ?? 'Не удалось создать запись';
      });
  },
});

export const {
  setMockMode,
  setBackendMode,
  clearGases,
} = gasesSlice.actions;

export default gasesSlice.reducer;