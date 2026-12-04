import { useState } from "react";
import { Search, X, Navigation } from "lucide-react";

import './Location.css';

function Location({isOpen,onClose}){
    const [searchValue,setSearchValue]=useState("");
    const [loadingLocation,setLoadingLocation]=useState(false);
    const [locationError,setLocationError]=useState("");

    if (!isOpen) return null;

    const detectCurrentLocation=()=>{
        if (!navigator.geolocation){
            setLocationError("Geolocation is not supported by your browser.")
            return;
        }
        setLoadingLocation(true);
        setLocationError("");

        navigator.geolocation.getCurrentPosition(
            (position)=>{
                const latitude=position.coords.latitude;
                const longtitude=position.coords.longitude;
                console.log("Latitude:", latitude);
                console.log("Longitude:", longitude);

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
                <div className="location-search">
                    <Search size={19} />

                    <input 
                        
                        type="text"
                        placeholder="Search area, street or PIN code"
                        value={searchValue}
                        onChange={(e)=>setSearchValue(e.target.value)}
                    />
                </div>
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
            </div>
        </div>
    );
}

export default Location;