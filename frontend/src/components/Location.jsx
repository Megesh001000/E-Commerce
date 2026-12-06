import { useEffect, useState } from "react";
import { Search, X, Navigation, MapPin,Check, Key} from "lucide-react";

import { useLocation } from "../context/LocationContext";
import LocationMap from "./LocationMap";
import './Location.css';

function Location({isOpen,onClose}){
    const { setSelectedAddress } = useLocation();

    const [searchValue,setSearchValue]=useState("");
    const [searchResults,setSearchResults]=useState([]);
    const [loadingSearch,setLoadingSearch]=useState(false);
    const [loadingLocation,setLoadingLocation]=useState(false);
    const [locationError,setLocationError]=useState("");

    const [coordinates,setCoordinates]=useState(null);
    const [address,setAddress]=useState(null);
    const [loadingAddress,setLoadingAddress]=useState(false);



   
    const detectCurrentLocation=()=>{
        console.log("location func starteed")
        if (!navigator.geolocation){
            setLocationError("Geolocation is not supported by your browser.")
            return;
        }
        setLoadingLocation(true);
        setLocationError("");
        console.log(" Requesting browser location");

        navigator.geolocation.getCurrentPosition(
            (position)=>{
                console.log("long lat received")
                const latitude=position.coords.latitude;
                const longitude=position.coords.longitude;
                console.log("Latitude:", latitude);
                console.log("Longitude:", longitude);
                setCoordinates({
                    latitude,
                    longitude,
                });

                setLoadingLocation(false);
            },(error)=>{
                setLoadingLocation(false);

                if(error.code ===1){
                    setLocationError("Location permission was denied.");

                }else if(error.code===2){
                    setLocationError("Your location is unavailable.");
                }else{
                    setLocationError("Unable to detect your location. ")
                }
            },
            {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 0
            }
        );

    };
    // Convert coordinates into a readable address
    const confirmLocation=()=>{
        if (!coordinates || !address) return;
        const addressParts =address.address || {};
        setSelectedAddress({
            label:"Home",
            recipient_name:"",
            phone:"",
            address_line1: [
                addressParts.house_number,
                addressParts.road,
            ].filter(Boolean).join(" "),
            address_line2:
                addressParts.neighbourhood || addressParts.suburb || "",
            locality:
                addressParts.suburb||
                addressParts.neighbourhood ||
                addressParts.village ||
                addressParts.town || 
                "",
            city:
                addressParts.city ||
                addressParts.town ||
                addressParts.municipality ||
                "",
            state: addressParts.state || "",
            postal_code: addressParts.postcode || "",
            country: addressParts.country || "",
            latitude: coordinates.latitude,
            longitude: coordinates.longitude,
            is_default: false,
        });
        onClose();
    }

    const searchAddress=async(e)=>{
        e.preventDefault();

        if (!searchValue.trim()) return;
        try{
            setLoadingSearch(true);
            setLocationError("");
            setSearchResults([]);

            const response=await fetch(
                `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(searchValue)}&addressdetails=1&limit=5`
            );

            if(!response.ok){
                throw new Error("Address search failed.");
            }

            const data=await response.json();

            setSearchResults(data);

            if (data.length === 0) {
                setLocationError("No matching locations found.");
            }
        } catch (error) {
                setLocationError("Unable to search for this address.");
        } finally {
            setLoadingSearch(false);
        }
    };

    useEffect(()=>{
        if(!coordinates) return;
        const controller=new AbortController();

        const timer=setTimeout(async()=>{
            try{
                setLoadingAddress(true);
                setAddress(null);
                setLocationError("");

                const {latitude,longitude}=coordinates;
                const response= await fetch(
                    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&addressdetails=1`,
                    {signal:controller.signal}
                );

                if (!response.ok){
                    throw new Error("Address lookup failed.");
                }

                const data=await response.json();
                setAddress(data)
            }catch (error){
                if (error.name !== "AbortError") {
                    setLocationError("Unable to find the address for this location.");
                }
            }finally{
                  if (!controller.signal.aborted) {
                    setLoadingAddress(false);
                }
            }
            
        },1200);
        return ()=>{
            clearTimeout(timer);
            controller.abort();
        };
    },[coordinates]);
    if (!isOpen) return null;

    // Save the confirmed delivery location
    return(
        <div className="location-overlay" onClick={onClose}>
            <div className="location-modal" onClick={(e)=>e.stopPropagation()}>
                <div className="location-modal-header">
                    <div>
                        <h2>Select your location</h2>
                        <p>Choose where you want your order delivered.</p>
                    </div>
                    <button onClick={onClose} aria-label="Close location popup">
                        <X size={20}/>
                    </button>
                </div>
                <form className="location-search" onSubmit={searchAddress}>
                    <Search size={19} />

                    <input 
                        
                        type="text"
                        placeholder="Search area, street or PIN code"
                        value={searchValue}
                        onChange={(e)=>setSearchValue(e.target.value)}
                    />
                    <button type="submit" disabled={loadingSearch}>
                        {loadingSearch ? "Searching..." : "Search"}
                    </button>
                </form>
                {searchResults.length >0 &&(
                    <div className="location-search-results">
                        {searchResults.map((result)=>(
                            <button
                                key={result.place_id}
                                type="button"
                                onClick={()=>{
                                    setCoordinates({
                                        latitude:Number(result.lat),
                                        longitude:Number(result.lon)
                                    });
                                    setSearchResults([]);
                                    setLocationError("");
                                }}

                            >
                                <MapPin size={17}/>
                                <span>{result.display_name}</span>
                            </button>
                        ))}
                    </div>
                )}
                <button className="use-current-location" onClick={detectCurrentLocation} disabled={loadingLocation}>
                    <Navigation size={19} />

                    
                    <span>
                        <strong>
                            {loadingLocation ? "Detecting location..." : "Use current location"}
                        </strong>
                        <small>
                            {loadingLocation
                                ? "Please wait..."
                                : "Detect your location automatically"}
                        </small>
                    </span>
                </button>
                {locationError && (
                    <p className="location-error">{locationError}</p>
                )}

                {coordinates &&(
                    <div className="location-selection">
                        <h3>
                            <MapPin size={17} />
                            Adjust your delivery location
                        </h3>

                        <LocationMap
                            latitude={coordinates.latitude}
                            longitude={coordinates.longitude}
                            onLocationChange={setCoordinates}
                        />
                        <div className="location-address">
                            {loadingAddress ?(
                                <p>Finding your address...</p>
                            ):address ?(
                                <>
                                    <strong>{address.name ||"Selected Location"}</strong>
                                    <p>{address.display_name}</p>
                                </>
                            ):(
                                <p>Address not available.</p>

                            )}
                        </div>
                         <button
                            className="confirm-location-btn"
                            onClick={confirmLocation}
                            disabled={!address || loadingAddress}
                        >
                            <Check size={18} />
                            Confirm delivery location
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}


export default Location;