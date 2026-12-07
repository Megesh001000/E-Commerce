import { useEffect, useState } from "react";
import { Search, X, Navigation, MapPin,Check} from "lucide-react";

import { useLocation } from "../context/LocationContext";
import LocationMap from "./LocationMap";
import './Location.css';


function getLocationDetails(result){
    const parts=result.display_name.split(",").map(part=>part.trim()).filter(Boolean);

    const title=result.name || parts[0] ||"Selected Location";
    
    const address=result.address || {};

        const details = [
        address.neighbourhood,
        address.suburb,
        address.village,
        address.town,
        address.city,
        address.city_district,
        address.state_district,
        address.state,
        address.postcode,
        address.country,
    ].filter(Boolean);

    const uniqueDetails=[...new Set(details)];

    return {
        title,
        details:uniqueDetails.length ? uniqueDetails.join(", ") : parts.filter(part=>part!==title).join(", ")
    } 
}
function Location({isOpen,onClose}){
    const { setSelectedAddress } = useLocation();

    const [searchValue,setSearchValue]=useState("");
    const [searchResults,setSearchResults]=useState([]);
    const [loadingSearch,setLoadingSearch]=useState(false);
    const [searchError,setSearchError]=useState("");
    const [loadingLocation,setLoadingLocation]=useState(false);
    const [locationError,setLocationError]=useState("");

    const [coordinates,setCoordinates]=useState(null);
    const [address,setAddress]=useState(null);
    const [loadingAddress,setLoadingAddress]=useState(false);
    
    const [step,setStep]=useState("location");
    const [addressForm,setAddressForm]=useState({
        label:"Home",
        recipient_name:"",
        phone:"",
        house_number:"",
        building_name:"",
        floor:"",
        street:"",
        locality:"",
        landmark:"",
        city:"",
        state:"",
        postal_code:"",
        country:"India",
    });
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
        setStep("details");
    
        // const addressParts =address.address || {};
        // setSelectedAddress({
        //     label:"Home",
        //     recipient_name:"",
        //     phone:"",
        //     address_line1: [
        //         addressParts.house_number,
        //         addressParts.road,
        //     ].filter(Boolean).join(" "),
        //     address_line2:
        //         addressParts.neighbourhood || addressParts.suburb || "",
        //     locality:
        //         addressParts.suburb||
        //         addressParts.neighbourhood ||
        //         addressParts.village ||
        //         addressParts.town || 
        //         "",
        //     city:
        //         addressParts.city ||
        //         addressParts.town ||
        //         addressParts.municipality ||
        //         "",
        //     state: addressParts.state || "",
        //     postal_code: addressParts.postcode || "",
        //     country: addressParts.country || "",
        //     latitude: coordinates.latitude,
        //     longitude: coordinates.longitude,
        //     is_default: false,
        // });
        // onClose();
    };

    const handleAddressChange=(e)=>{
        const {name,value}=e.target;
        setAddressForm(prev=>({
            ...prev,
            [name]:value,
        }))
    }

    const saveAddress=(e)=>{
        e.preventDefault();
        if(!coordinates) return;
        const addressLine1 = [
        addressForm.house_number,
        addressForm.building_name,
        addressForm.street,
        ].filter(Boolean).join(", ");

        const addressLine2 = [
            addressForm.floor ? `Floor ${addressForm.floor}` : "",
            addressForm.landmark ? `Near ${addressForm.landmark}` : "",
        ].filter(Boolean).join(", ");

        setSelectedAddress({
            label: addressForm.label.toLowerCase(),
            recipient_name: addressForm.recipient_name,
            phone: addressForm.phone,
            address_line1: addressLine1,
            address_line2: addressLine2,
            locality: addressForm.locality,
            city: addressForm.city,
            state: addressForm.state,
            postal_code: addressForm.postal_code,
            country: addressForm.country,
            latitude: coordinates.latitude,
            longitude: coordinates.longitude,
            is_default: false,
        });

        setStep("location");
        onClose();
    };
    

    const searchAddress=async(e)=>{
        e.preventDefault();

        if (loadingSearch || !searchValue.trim()) return;
        try{
            setLoadingSearch(true);
            setSearchError("");
            setLoadingLocation(false);
            setSearchResults([]);
            

            // const response=await fetch(
            //     `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(searchValue)}&addressdetails=1&limit=5`
            // );
            const response = await fetch(
                `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(searchValue)}&addressdetails=1&limit=7&countrycodes=in&namedetails=1&layer=address,poi,railway,natural,manmade`
            );

            if(!response.ok){
                throw new Error("Address search failed.");
            }

            const data=await response.json();

            

            if (data.length === 0) {
                setSearchError("No matching locations found. Try another area or PIN code.");
            }
            else{
                setSearchResults(data)
            }
        } catch (error) {
                console.error("Search error:", error);
                setSearchError("Unable to search right now. Please check your internet connection and try again.");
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
                            const parts = data.address || {};

                setAddressForm(prev => ({
                    ...prev,
                    house_number: parts.house_number || "",
                    street: parts.road || "",
                    locality:
                        parts.suburb ||
                        parts.neighbourhood ||
                        parts.village ||
                        parts.town ||
                        "",
                    city:
                        parts.city ||
                        parts.town ||
                        parts.municipality ||
                        "",
                    state: parts.state || "",
                    postal_code: parts.postcode || "",
                    country: parts.country || "India",
                }));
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
   

    useEffect(()=>{
        if (!isOpen) return;
        const previousOverflow=document.body.style.overflow;
        document.body.style.overflow="hidden";
        return()=>{
            document.body.style.overflow=previousOverflow;
        };
    },[isOpen]);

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
                {step==="location"&&(
                    <>
                        <form className="location-search" onSubmit={searchAddress}>
                            <Search size={19} />

                            <input 
                                
                                type="text"
                                placeholder="Search area, street or PIN code"
                                value={searchValue}
                                onChange={(e)=>setSearchValue(e.target.value)}
                            />
                            <button type="submit" disabled={loadingSearch||!searchValue.trim()}>
                                {loadingSearch ? "Searching..." : "Search"}
                            </button>
                        </form>
                        {loadingSearch &&(
                            <p className="location-search-status">
                                Searching for locations...
                            </p>
                        )}
                        {searchError && !loadingSearch &&(
                            <p className="location-search-error">
                                {searchError}
                            </p>
                        )}
                        {searchResults.length >0 &&(
                            <div className="location-search-results">
                                {searchResults.map((result)=>{
                                    const {title,details}=getLocationDetails(result);
                                    return(
                                        <button
                                            key={result.place_id}
                                            type="button"
                                            onClick={()=>{
                                                setCoordinates({
                                                    latitude:Number(result.lat),
                                                    longitude:Number(result.lon)
                                                });
                                                setSearchResults([]);
                                                setSearchError("");
                                                setLocationError("");
                                            }}

                                        >
                                            <MapPin size={18}/>

                                            <span className="location-result-text">
                                                <strong>{title}</strong>
                                                <small>{details}</small>
                                            </span>
                                        </button>
                                    );
                                })}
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
                    </>
                )}
                {step ==="details" &&(
                    <form action="" className="address details-form" onSubmit={saveAddress}>
                        <h3>Enter delivery details</h3>
                        <p>Help us deliver your order to the right place.</p>
                    </form>
                )}
            </div>
        </div>
    );
}


export default Location;