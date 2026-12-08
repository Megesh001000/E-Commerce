import { useEffect, useState } from "react";
import { Search, X, Navigation, MapPin,Check,Plus,Pencil,Trash2} from "lucide-react";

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
    const { addresses,selectedAddress,selectAddress,updateAddress,deleteAddress,addAddress } = useLocation();

    const [searchValue,setSearchValue]=useState("");
    const [searchResults,setSearchResults]=useState([]);
    const [loadingSearch,setLoadingSearch]=useState(false);
    const [searchError,setSearchError]=useState("");
    const [loadingLocation,setLoadingLocation]=useState(false);
    const [locationError,setLocationError]=useState("");

    const [coordinates,setCoordinates]=useState(null);
    const [address,setAddress]=useState(null);
    const [loadingAddress,setLoadingAddress]=useState(false);
    
    const [editingAddressId,setEditingAddressId]=useState(null);
    const [step,setStep]=useState("saved");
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

        const addressData={
            label: addressForm.label.toLowerCase(),
            recipient_name: addressForm.recipient_name,
            phone: addressForm.phone,
            address_line1: addressLine1,
            address_line2: addressLine2,
            house_number:addressForm.house_number,
            building_name: addressForm.building_name,
            floor: addressForm.floor,
            street: addressForm.street,
            landmark: addressForm.landmark,

            locality: addressForm.locality,
            city: addressForm.city,
            state: addressForm.state,
            postal_code: addressForm.postal_code,
            country: addressForm.country,
            latitude: coordinates.latitude,
            longitude: coordinates.longitude,
            is_default: false,
        };

        if(editingAddressId){
            updateAddress(editingAddressId,addressData);
        }else{
             
            addAddress(addressData);
    
        }
        setEditingAddressId(null);
        setCoordinates(null);
        setAddress(null);
        setStep("saved"); 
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
                if (!editingAddressId){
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
                }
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
                {step==="saved" &&(
                    <div className="saved-addresses">
                        <div className="saved-addresses-header">
                            <h3>Your saved addresses</h3>
                            <button
                                type="button"
                                onClick={()=>{
                                    setEditingAddressId(null);
                                    setAddressForm({
                                        label: "Home",
                                        recipient_name: "",
                                        phone: "",
                                        house_number: "",
                                        building_name: "",
                                        floor: "",
                                        street: "",
                                        locality: "",
                                        landmark: "",
                                        city: "",
                                        state: "",
                                        postal_code: "",
                                        country: "India",
                                    });
                                    setCoordinates(null);
                                    setAddress(null);
                                    setStep("location");
                                }}
                            >
                                <Plus size={10}/>
                                Add new address
                            </button>
                        </div>

                        {addresses.length===0 ?(
                            <div className="no-saved-address">
                                <MapPin size={35}/>
                                <h3>No saved addresses yet</h3>
                                <p>Add an address to get your orders delivered.</p>
                            </div>
                        ):(
                            <div className="saved-address-list">
                                {addresses.map((item)=>(
                                    <div key={item.id} className={`saved-address-card ${selectedAddress?.id ===item.id ?"selected":""}`}>
                                        <div className="saved-address-info" onClick={()=>selectAddress(item.id)}>
                                            <div className="saved-address-icon">
                                                <MapPin size={20}/>
                                            </div>

                                            <div>
                                                <div className="saved-address-title">
                                                    <strong>{item.label}</strong>

                                                    {selectedAddress?.id ===item.id&&(
                                                        <span>Selected</span>
                                                    )}
                                                </div>
                                                <p>{item.recipient_name}</p>

                                                <p>{item.address_line1} {item.address_line2 && `,${item.address_line2}`}</p>

                                                <p>{item.locality}, {item.city}</p>

                                                <small>{item.phone}</small>
                                            </div>

                                        </div>
                                        <div className="saved-address-actions">
                                            <button
                                                type="button"
                                                aria-label="Edit-address"
                                                onClick={()=>{
                                                    setEditingAddressId(item.id);
                                                    setAddressForm({
                                                        label: item.label
                                                            ? item.label.charAt(0).toUpperCase() + item.label.slice(1)
                                                            : "Home",
                                                        recipient_name: item.recipient_name || "",
                                                        phone: item.phone || "",
                                                       house_number: item.house_number || "",
                                                        building_name: item.building_name || "",
                                                        floor: item.floor || "",
                                                        street: item.street || "",
                                                        landmark: item.landmark || "",
                                                        locality: item.locality || "",
                                                        city: item.city || "",
                                                        state: item.state || "",
                                                        postal_code: item.postal_code || "",
                                                        country: item.country || "India",
                                                    });

                                                    setCoordinates({
                                                        latitude:item.latitude,
                                                        longitude:item.longitude,
                                                    });

                                                    setAddress(null);
                                                    setStep("location");

                                                }}
                                            
                                            >
                                                <Pencil size={17}/>
                                            </button>

                                            <button
                                                type="button"
                                                aria-label="Delete address"
                                                onClick={()=>{
                                                    if(window.confirm("Are you sure you want to delete this address?")){
                                                        deleteAddress(item.id);
                                                    }
                                                }}
                                            >
                                                <Trash2 size={17}/>
                                            </button>
                                        </div>

                                    </div>
                                ))}

                            </div>
                        )}
                    </div>
                )}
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
                    <form  className="address details-form" onSubmit={saveAddress}>
                        <h3>Enter delivery details</h3>
                        <p>Help us deliver your order to the right place.</p>
                        <div className="address-form-group">
                            <label >House / Flat / Door number *</label>
                            <input 
                                name="house_number" 
                                value={addressForm.house_number} 
                                onChange={handleAddressChange}
                                placeholder="e.g. Flat 302"
                                required
                                
                            />
                        </div>
                        <div className="address-form-group">
                            <label >Building / Apartment name</label>
                            <input 
                                name="building_name" 
                                value={addressForm.building_name}
                                onChange={handleAddressChange}
                                placeholder="Building Name"
                                 
                            />
                        </div>
                        <div className="address-form-group">
                            <label >Floor</label>
                            <input 
                                name="floor" 
                                value={addressForm.floor}
                                onChange={handleAddressChange}
                                placeholder="e.g. 3rd floor"
                                 
                            />
                        </div>
                        <div className="address-form-group">
                            <label >Street / Road *</label>
                            <input 
                                name="street" 
                                value={addressForm.street}
                                onChange={handleAddressChange}
                                placeholder="Street Name"
                                required
                                 
                            />
                        </div>
                        <div className="address-form-group">
                            <label>Area / Locality *</label>
                            <input
                                name="locality"
                                value={addressForm.locality}
                                onChange={handleAddressChange}
                                placeholder="Area or locality"
                                required
                            />
                        </div>

                        <div className="address-form-group">
                            <label>Nearby landmark</label>
                            <input
                                name="landmark"
                                value={addressForm.landmark}
                                onChange={handleAddressChange}
                                placeholder="e.g. Near railway station"
                            />
                        </div>

                        <div className="address-form-group">
                            <label>City *</label>
                            <input
                                name="city"
                                value={addressForm.city}
                                onChange={handleAddressChange}
                                required
                            />
                        </div>

                        <div className="address-form-group">
                            <label>State *</label>
                            <input
                                name="state"
                                value={addressForm.state}
                                onChange={handleAddressChange}
                                required
                            />
                        </div>

                        <div className="address-form-group">
                            <label>PIN code *</label>
                            <input
                                type="text"
                                name="postal_code"
                                value={addressForm.postal_code}
                                onChange={handleAddressChange}
                                placeholder="6-digit PIN code"
                                maxLength={6}
                                pattern="[0-9]{6}"
                                required
                            />
                        </div>

                        <h3>Conntact details</h3>

                        <div className="address-form-group">
                            <label >Recipient Name</label>
                            <input  
                            
                                name="recipient_name"
                                value={addressForm.recipient_name}
                                onChange={handleAddressChange}
                                placeholder="Full name "
                                required
                            />
                        </div>

                        <div className="address-form-group">
                            <label> Mobile Number *</label>
                            <input 
                                type="tel"
                                name="phone"
                                value={addressForm.phone}
                                onChange={handleAddressChange}
                                placeholder="10-digit mobile number"
                                pattern="[0-9]{10}"
                                required
                                maxLength={10} />
                        </div>

                        <h3>Save address as</h3>

                        <div className="address-type-options">
                            {["Home","Work","Other"].map(type=>(
                                <button
                                    key={type}
                                    type="button"
                                    className={addressForm.label===type ?"active":""}
                                    onClick={()=>{
                                        setAddressForm(prev=>({...prev,label:type}))
                                    }}
                                
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                        <button
                            type="button"
                            className="address-back-btn"
                            onClick={()=>setStep("location")}
                        >
                            Back to map
                        </button>
                        <button type="submit" className="confirm-location-btn">
                            Save delivery address
                        </button>



                    </form>
                )}
            </div>
        </div>
    );
}


export default Location;