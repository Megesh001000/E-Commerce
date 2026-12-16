import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import {Search,ShoppingBag,UserRound, MapPin, ChevronDown} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import "./Navbar.css";

import { useCart } from "../context/CartContext";
import { useLocation } from "../context/LocationContext";

import Location from './Location';
import CategoryMenu from "./CategoryMenu";
import Categories from "../pages/Categories";
function MainNavbar(){
    const [expanded,setExpanded]=useState(false);
    const {cart}=useCart();
    const cartCount=cart.reduce(
        (total,item)=>total + item.quantity,
        0
    );

    const {selectedAddress}=useLocation()
    const [locationOpen,setLocationOpen]=useState(false);
    return(
        <>
            <Navbar expand="lg" className="nova-navbar" expanded={expanded} onToggle={setExpanded}>
                <Container>
                    <Navbar.Brand href="/" className="nova-brand">nōva<span>.</span></Navbar.Brand>

                    <button className="navbar-location " onClick={()=>setLocationOpen(true)}>
                        <MapPin size={18}/>

                        <span className="location-text">
                            <small>Deliver to</small>
                            <strong>
                                {selectedAddress ? selectedAddress.locality || selectedAddress.city : "Select location"}
                            </strong>
                            
                        </span>
                        <ChevronDown size={15} />
                    </button>
                    <Navbar.Toggle aria-controls="nova-navigation" aria-label="Toggle navigation" className={`custom-toggler ${expanded ? 'active' : ' '}`}>
                        <span></span>
                        <span></span>
                        <span></span>
                    </Navbar.Toggle>
                        <Navbar.Collapse className="nova-navigation">
                            <Nav className="mx-auto nova-links">
                                <Nav.Link href="/" onClick={()=>setExpanded(false)}>Home </Nav.Link>
                                <Nav.Link href="/shop"  onClick={()=>setExpanded(false)}>Shop</Nav.Link>
                                {/* <Nav.Item className="category-menu-nav-item"><CategoryMenu/></Nav.Item> */}
                                <Nav.Link href="/categories" onClick={()=>setExpanded(false)}>Categories</Nav.Link>
                                <Nav.Link href="/about"  onClick={()=>setExpanded(false)}>About</Nav.Link>
                            </Nav>

                            <div className="nova-actions">
                                <button aria-label="Search"><Search /></button>
                                <button aria-label="Account"><UserRound /></button>
                                <Link to='/cart' className="navbar-cart" aria-label={`Shopping cart, ${cartCount} items`}>
                                    <ShoppingBag />
                                    {cartCount >0 && (
                                        <span className="cart-count">{cartCount}</span>
                                    
                                    )}
                                </Link>
                            </div>  
                        </Navbar.Collapse>
                
                </Container>
            </Navbar>
            <Location
                isOpen={locationOpen}
                onClose={()=>setLocationOpen(false)}
            />
        </>
    );
}

export default MainNavbar   