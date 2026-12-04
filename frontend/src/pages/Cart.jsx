import {Link} from 'react-router-dom';

import { Trash2 } from 'lucide-react';

import {useCart} from '../context/CartContext';
import './Cart.css';

const MEDIA_URL='http://127.0.0.1:8000';

function Cart(){
    const {cart,increaseQuantity,decreaseQuantity,removeFromCart}=useCart();

    const cartTotal=cart.reduce(
        (total,item)=>total+Number(item.price) * item.quantity,
        0
    );

    return(
        <main className="cart-page">
            <div className="container">
                <div className="cart-header">
                    <h1>Shopping Cart</h1>
                    <p>{cart.length} different products in your cart</p>
                </div>

                {cart.lengrh ===0 ? (

                    <div className="cart-empty">
                        <h2>Your cart is empty</h2>
                        <p>Looks like you haven't added anything yet.</p>
                        <Link to="/shop" className='cart-shop-btn'>
                            Explore Products
                        </Link>
                        
                    </div>
                ):(
                    <div className="cart-layout">
                        <section className="cart-items">
                            {cart.map(item=>{
                                const primaryImage=item.images?.find(
                                    image=>image.is_primary
                                )

                                const imageUrl= primaryImage?.image 
                                                ?`${MEDIA_URL}${primaryImage.image}`
                                                :primaryImage?.image_url ||''

                                return(
                                    <div className="cart-item" key={item.id}>
                                        <div className="cart-item-image">
                                            {imageUrl ?(
                                                <img src={imageUrl} alt={item.name} />
                                            ):(
                                                <div className="product-image-placeholder">
                                                    Image coming soon
                                                </div>
                                            )}
                                        </div>

                                        <div className="cart-item-details">
                                            <h3>{item.name}</h3>

                                            <p className="cart-item-price">
                                                ₹{Number(item.price).toLocaleString('en-IN')}
                                            </p>

                                            <div className="cart-quantity">
                                                <button onClick={()=>decreaseQuantity(item.id)}>
                                                    -
                                                </button>
                                                <span>{item.quantity}</span>
                                                <button onClick={()=>increaseQuantity(item.id)}>
                                                    +
                                                </button>

                                            </div>
                                           
                                            
                                        </div>

                                        <div className="cart-item-subtotal">
                                            <p>
                                                ₹{(
                                                    Number(item.price) * item.quantity
                                                 ).toLocaleString('en-IN')
                                                }
                                            </p>
                                            <button
                                                className='cart-remove-btn'
                                                onClick={()=>removeFromCart(item.id)}
                                                title='Remove from cart'
                                                aria-label={`Remove ${item.name} from cart`}
                                            
                                            >
                                                <Trash2 size={18}></Trash2>
                                            </button>
                                        </div>
                                        
                                    </div>
                                );


                            })}
                        </section>
                        <aside className="cart-summary">
                            <h2>Order Summary</h2>
                            <div className="cart-summary-row">
                                <span>Subtotal</span>
                                <span>
                                    ₹{cartTotal.toLocaleString("en-IN")}
                                </span>
                            </div>
                            <div className="cart-summary-row">
                                <span>Delivery</span>
                                <span>Calculated at checkout</span>
                            </div>

                            <div className="cart-summary-total">
                                <span>Total</span>
                                <strong>
                                    ₹{cartTotal.toLocaleString("en-IN")}
                                </strong>
                            </div>

                            <button className="cart-checkout-btn">
                                Proceed to Checkout
                            </button>

                            <Link to="/shop" className="continue-shopping">
                                Continue Shopping
                            </Link>
                        </aside>
                    </div>
                )}
                
            </div>
        </main>
    )
}   

export default Cart;