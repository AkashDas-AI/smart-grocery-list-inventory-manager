import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import store from './store/store';
import { logout } from './store/slices/authSlice';
import { setUnauthorizedHandler } from './services/apiClient';
import App from './App.jsx';
import './index.css';

setUnauthorizedHandler(() => {
  store.dispatch(logout());
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>
);
