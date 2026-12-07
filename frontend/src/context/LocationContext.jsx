import {createContext,useContext,useState,useEffect} from 'react';

const LocationContext=createContext();

export function LocationProvider({children}){
    const [selectedAddress,setSelectedAddress]=useState(()=>{
        try{
            const savedAddress=localStorage.getItem("selectedAddress");
            return savedAddress ? JSON.parse(savedAddress):null;
        }catch (error){
            console.error("Failed to load selected address:", error);
            return null;
        }
    });

    useEffect(()=>{
        if(selectedAddress){
            localStorage.setItem("selectedAddress", JSON.stringify(selectedAddress));
        }else{
            localStorage.removeItem("selectedAddress")
        }
    },[selectedAddress]);

    return(
        <LocationContext.Provider value={{selectedAddress,setSelectedAddress}}>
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