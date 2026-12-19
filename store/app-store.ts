"use client";

import { configureStore, createSlice } from "@reduxjs/toolkit";

import { AppEventName } from "@/lib/keys";

export type AppEventsState = {
  [AppEventName.publicFeed]: number;
  [AppEventName.replacePhoto]: number;
  [AppEventName.canvasesChanged]: number;
};

const eventsSlice = createSlice({
  name: "events",
  initialState: {
    publicFeed: 0,
    replacePhoto: 0,
    canvasesChanged: 0,
  } satisfies AppEventsState,
  reducers: {
    publicFeedChanged(state) {
      state.publicFeed += 1;
    },
    replacePhotoRequested(state) {
      state.replacePhoto += 1;
    },
    canvasesChanged(state) {
      state.canvasesChanged += 1;
    },
  },
});

export const { publicFeedChanged, replacePhotoRequested, canvasesChanged } =
  eventsSlice.actions;

export function makeAppStore() {
  return configureStore({
    reducer: {
      events: eventsSlice.reducer,
    },
  });
}

export type AppStore = ReturnType<typeof makeAppStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

let clientStore: AppStore | undefined;

export function getAppStore(): AppStore {
  if (typeof window === "undefined") {
    return makeAppStore();
  }
  if (!clientStore) {
    clientStore = makeAppStore();
  }
  return clientStore;
}

export function emitPublicFeed() {
  if (typeof window === "undefined") return;
  getAppStore().dispatch(publicFeedChanged());
}

export function emitReplacePhoto() {
  if (typeof window === "undefined") return;
  getAppStore().dispatch(replacePhotoRequested());
}

export function emitCanvasesChanged() {
  if (typeof window === "undefined") return;
  getAppStore().dispatch(canvasesChanged());
}
