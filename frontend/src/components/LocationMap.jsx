import {MapContainer,TileLayer,Marker,useMapEvents} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
    iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

function MapClickerHandler({onLocationChange}){
    useMapEvents({
        click(event){
            onLocationChange({
                latitude:event.latlng.lat,
                longitude:event.latlng.lng,
            });
        },
    });
    return null


}

function LocationMap({latitude,longitude,onLocationChange}){
    const position=[latitude,longitude];
    return(
        <MapContainer
            center={position}
            scrollWheelZoom={true}
            zoom={15}
            style={{height:"300px",width:"100%"}}
        >
            <TileLayer 
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                 url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapClickerHandler onLocationChange={onLocationChange}/>
            <Marker 
                position={position}
                draggable={true}

                eventHandlers={{
                    dragend(event){
                        const marker=event.target;
                        const point=marker.getLatLng();
                         onLocationChange({
                            latitude: point.lat,
                            longitude: point.lng,
                        });
                    },
                }}
            
            />

        </MapContainer>
    );
}
export default LocationMap