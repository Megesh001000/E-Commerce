import { Link } from "react-router-dom";
import {useWishlist} from "../context/WishlistContext"
import {Trash2} from "lucide-react";
import { useCart } from "../context/CartContext";
import "./Wishlist.css"
const MEDIA_URL = "http://127.0.0.1:8000";

function Wishlist(){
    const {wishlist,toggleWishlist}=useWishlist();

    const {addToCart,increaseQuantity,decreaseQuantity,getCartQuantity}=useCart();

   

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
                                                <div className="wislist-cart-actions">
                                                    {getCartQuantity(product.id)===0?(
                                                        <button className="wishlist-add-btn" onClick={()=>addToCart(product)} disabled={product.stock<=0}>
                                                            {product.stock<=0 ?"Out of Stock":"Add to Cart"}
                                                        </button>
                                                    ):(
                                                        <div className="wishlist-quantity-controls">
                                                            <button onClick={()=>decreaseQuantity(product.id)} disabled={getCartQuantity(product.id)<=1}>-</button>
                                                            <span>{getCartQuantity(product.id)}</span>
                                                            <button onClick={()=>increaseQuantity(product.id)} disabled={getCartQuantity(product.id)>=product.stock}>+</button>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* <Link to={`/shop/product/${product.slug}`} className="wishlist-view-btn" >
                                                    View Product 
                                                </Link> */}
                                                <button className="wishlist-remove-icon" onClick={()=>toggleWishlist(product)}  aria-label="Remove from wishlist"  title="Remove from wishlist">
                                                   <Trash2 size={15}/>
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