import { Link } from "react-router-dom";
import {useWishlist} from "../context/WishlistContext"

import "./Wishlist.css"
const MEDIA_URL = "http://127.0.0.1:8000";

function Wishlist(){
    const {wishlist,toggleWishlist}=useWishlist();

   

    return(
        <main className="wishlist-page">
            <div className="container">
                <div className="wishlist-header">
                    <h1>My Wishlist</h1>
                    <p>{wishlist.length} saved products</p>
                </div>

                {wishlist.length ===0 ?(
                    <div className="wishlist-empty">
                        <h2>Your wishlist is empty</h2>
                        <p>Explore our collection and save your favourites.</p>
                        <Link to="/shop" className="wishlist-shop-btn">
                            Explore Products
                        </Link>
                    </div>
                ):(
                    <div className="wishlist-grid">
                        {wishlist.map(product=>{
                            const primaryImage=product.images?.find(image=>image.is_primary);
                            const imageUrl=primaryImage?.image ? `${MEDIA_URL}${primaryImage.image}`:primaryImage?.image_url || "";
                            return(
                                    <article className="wishlist-card" key={product.id}>
                                        <Link  to={`/shop/product/${product.slug}`} className="wishlist-image-link"> 
                                            <div className="wishlist-image">
                                                {imageUrl ?(
                                                    <img 
                                                        src={imageUrl} 
                                                        alt={product.name} 
                                                        onError={(e)=>{
                                                            e.currentTarget.style.display='none'
                                                            e.currentTarget.parentElement.innerHTML= '<div class="product-image-placeholder">Image coming soon</div>';

                                                        }} 
                                                    />
                                                ):(
                                                    <div className="product-image-placeholder">
                                                            Image coming soon
                                                    </div>
                                                )}


                                            </div>
                                        </Link>
                                        
                                        <div className="wishlist-card-details">
                                            <h3>{product.name}</h3>
                                            <p>₹{Number(product.price).toLocaleString('en-IN')}</p>

                                            <div className="wishlist-actions">
                                                <Link to={`/shop/product/${product.slug}`} className="wishlist-view-btn" >
                                                    View Product 
                                                </Link>
                                                <button onClick={()=>toggleWishlist(product)}>
                                                    Remove from wishlist
                                                </button>
                                            </div>
                                        </div>
                                        

                                    
                                    </article>
                                )

                            })}
                    </div>
                )}
            </div>
        </main>
    )
};

export default Wishlist;