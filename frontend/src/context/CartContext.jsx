import { useState,useEffect,useContext, createContext } from "react";

const CartContext=createContext()

export function CartProvider({children}){
    const [cart,setCart]=useState(()=>{
        try{
            const savedItem=localStorage.getItem('cart');
            return savedItem ? JSON.parse(savedItem):[]
        }catch (error) {
            console.error("Failed to load cart:", error);
            return [];
        }  
    });

    useEffect(()=>{
        localStorage.setItem('cart',JSON.stringify(cart))
    },[cart])

    const addToCart=(product)=>{
        setCart((prev)=>{
            const existingProduct=prev.find(
                item=>item.id=== product.id
            );

            if(existingProduct){
                return prev.map(item=>
                    item.id===product.id
                    ? {...item,quantity:item.quantity+1}
                    :item
                );
            }

            return [...prev,{...product,quantity:1}];

        }); 
    };

    const increaseQuantity=(productId)=>{
        setCart(prev=>
            prev.map(item=>
                item.id===productId
                ?{...item,quantity:item.quantity+1}
                :item
            )
        );
    };

    const decreaseQuantity=(productId)=>{
        setCart(prev=>
            prev.map(item=>
                item.id===productId
                ?{...item,quantity:item.quantity-1}
                :item
            ).filter(item=>item.quantity>0)
        );
    
    };

    const removeFromCart=(productId)=>{
        setCart(prev=>
            prev.filter(item=>item.id !=productId)
        );
    };

    const getCartQuantity=(productId)=>{
        const product=cart.find(item=>item.id===productId);
        return product ?product.quantity :0;
    };

    return(
        <CartContext.Provider
            value={{
                 
                cart,
                addToCart,
                increaseQuantity,
                decreaseQuantity,
                removeFromCart,
                getCartQuantity
            
            }}
        
        >
            {children}
        </CartContext.Provider>
    );
}

export  function useCart(){
    return useContext(CartContext)
}
