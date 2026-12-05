import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

import 'bootstrap/dist/css/bootstrap.min.css'
import "leaflet/dist/leaflet.css";

import { WishlistProvider } from './context/WishlistContext'
import { CartProvider } from  './context/CartContext'
import { LocationProvider } from './context/LocationContext.jsx'
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <LocationProvider>
        <WishlistProvider>
            <CartProvider>
              <App />
            </CartProvider>
      
        </WishlistProvider>
      </LocationProvider>
    </BrowserRouter>
  </StrictMode>,
)
