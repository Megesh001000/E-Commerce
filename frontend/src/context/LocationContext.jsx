import {createContext,useContext,useState,useEffect} from 'react';

const LocationContext=createContext();

function createAddressId(){
    return `${Date.now()}-${Math.random().toString(36).slice(2,9)}`;
}

export function LocationProvider({children}){
    const [addresses,setAddresses]=useState(()=>{
        try{
            // migrate the previously stored single address.
            const savedAddress=localStorage.getItem("savedAddresses");
            if (savedAddress){
                return JSON.parse(savedAddress);
            }
            // return savedAddress ? JSON.parse(savedAddress):null;

            const oldAddress=localStorage.getItem("selectedAddress");
            if (oldAddress){
                const parsedAddress=JSON.parse(oldAddress);

                return[{
                    ...parsedAddress,
                    id:parsedAddress.id ||createAddressId()
                }];
            }
            return[];
        }catch (error){
            console.error("Failed to load selected address:", error);
            return [];
        }
    });
    const [selectedAddress,setSelectedAddressState]=useState(()=>{
        try{
            const savedAddress=localStorage.getItem("selectedAddress");

            if (savedAddress){
                const parsedAddress=JSON.parse(savedAddress);
                return addresses.find(
                    address=>address.id===parsedAddress.id
                ) ||addresses[0] ||null;
            }
            
            return addresses[0]||null;
        }catch (error) {
            console.error("Failed to load selected address:", error);
            return null;
        }
    });

    useEffect(()=>{         //keep saved address and selected address in localstorage
        localStorage.setItem("savedAddresses",JSON.stringify(addresses));
    },[addresses])

    useEffect(()=>{
        if(selectedAddress){
            localStorage.setItem("selectedAddress", JSON.stringify(selectedAddress));
        }else{
            localStorage.removeItem("selectedAddress")
        }
    },[selectedAddress]);


    //ADD NEW ADDRESS AND SELECT IT
    const addAddress=(address)=>{
        const newAddress={
            ...address,
            id:address.id ||createAddressId()
        }
        setAddresses(prev=>[...prev,newAddress]);
        setSelectedAddressState(newAddress);
        return  newAddress;
    };

    //UPDATE EXISTING ADDRESS
    const updateAddress=(id,updateAddress)=>{
        setAddresses(prev=>prev.map(address=>address.id===id ?{...address,...updateAddress,id}:address));
        setSelectedAddressState(prev=>prev?.id===id?{...prev,...updateAddress,id}:prev);
    };

    //DELETE ADDRESS
    const deleteAddress=(id)=>{
       
            const updatedAddresses=addresses.filter(address=>address.id !== id);
            setAddresses(updatedAddresses);
            if (selectedAddress?.id === id) {
                setSelectedAddressState(updatedAddresses[0] || null);
            }

        
    };

    // select existing address

    const selectAddress=(id)=>{
        const address=addresses.find(item=>item.id===id);
        if(address){
            setSelectedAddressState(address);
        }
    };

    const setSelectedAddress=(address)=>{
        if (!address){


            setSelectedAddressState(null);
            return;
        }

        const existingAddress=address.id?addresses.find(item=>item.id===address.id):null;

        if (existingAddress) {
            updateAddress(address.id, address);
        } else {
            addAddress(address);
        }
    };
    return(
        <LocationContext.Provider value={{addresses,selectAddress,addAddress,selectedAddress,updateAddress,deleteAddress,setSelectedAddress}}>
            {children}
        </LocationContext.Provider>
    )
}

export function useLocation(){
    const context= useContext(LocationContext);
    if (!context) {
        throw new Error("useLocation must be used inside LocationProvider");
    }
    return context;
}