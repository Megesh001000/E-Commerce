import { useState } from 'react'

import { Route,Routes } from 'react-router-dom'
import './App.css'
import MainNavbar from './components/Navbar'
import Home  from './pages/Home'
import Shop from './pages/Shop'
import ProductDetail from './pages/ProductDetail'
import Wishlist from './pages/Wishlist'
import Cart from './pages/Cart'
import Categories from './pages/Categories'
// import CategoryMenu from "./components/CategoryMenu"

function App() {
  return(
    <>
    <MainNavbar/>
    <Routes>
      <Route path="/" element={<Home />}/>
      <Route path="/shop" element={<Shop />}/>
      <Route path='/shop/product/:slug' element={<ProductDetail/>}/>
      <Route path='/shop/wishlist' element={<Wishlist/>}/>
      <Route path='/cart' element={<Cart/>}></Route>
      <Route path="/categories" element={<Categories/>}/>
    </Routes>
    
    </>
  )
}

export default App