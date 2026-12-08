import { createSlice } from '@reduxjs/toolkit';
import { DEMO_ALERTS } from '../../features/alerts/data/alertsDemoData';

const initialState = {
  items: DEMO_ALERTS,
  status: 'idle',
  error: null,
  isDemo: true,
};

const alertsSlice = createSlice({
  name: 'alerts',
  initialState,
  reducers: {},
});

export const selectAlerts = (state) => state.alerts.items;
export const selectAlertsStatus = (state) => state.alerts.status;
export const selectAlertsError = (state) => state.alerts.error;

export default alertsSlice.reducer;
