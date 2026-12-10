import "./CategoryMenu.css"
import { useState,useEffect, use } from "react"

import { ChevronDown,ChevronUp, ChevronRight } from "lucide-react"
import { useNavigate } from "react-router-dom"

const API_URL = "http://127.0.0.1:8000/api/categories/";

function CategoryMenu(){
    const [categories,setCategories]=useState([]);
    const [activeCategory,setActiveCategory]=useState(null);
    const [expandedCategories,setExpandedCategories]=useState({});
    const [loading,setLoading]=useState(true);

    const navigate=useNavigate();

    useEffect(()=>{
        const fetchCategories=async()=>{
            try{
                const response=await fetch(API_URL);
                if (!response.ok) {
                    throw new Error("Failed to fetch categories");
                }
                const data=await response.json();
                setCategories(data.results ??data);

            }catch(error){
                console.error("Category fetch error:", error);
            }finally{
                setLoading(false);
            }
        };
        fetchCategories();
    },[]);

    const toggleCategory=(id)=>{
        setExpandedCategories(prev=>({
            ...prev,
            [id]:!prev.id
        }));
    };

    const renderChildren=(items,level=0)=>{
        return items.map(category=>(
            <div className="category-child" key={category.id}>
                <button 
                    className="category-child-btn"
                    style={{paddingLeft:`${12 +level*18}px`}}
                    onClick={()=>{
                        if(category.children?.length){
                            toggleCategory(category.id);
                        }else{
                            navigate(`/shop?category=${category.slug}`);
                        }
                    }}

                >
                    <span>{category.name}</span>
                    
                    {category.children?.length>0 &&(
                        <ChevronRight   size={16}/>
                    )}
                </button>
                {category.children?.length>0 &&
                    expandedCategories[category.id] &&(
                        <div className="category-nested">
                            {renderChildren(category.children,level+1)}
                        </div>
                    )
                }
            </div>
        ));

    };

    return(
        <div className="category-menu">
            <button className="category-menu-trigger" onClick={()=>setActiveCategory(activeCategory==="menu"?null:"menu")}>
                Categories
                <ChevronDown size={15}/>
            </button>
            {activeCategory ==="menu"&&(
                <div className="category-menu-panel">
                    {loading ?(
                        <p>Loading Categories...</p>
                    ):categories.length===0?(
                        
                        <p>No categories available.</p>
                    ):(
                        <div className="category-menu-grid">
                            {categories.map(category=>(
                                <div className="category-parent" key={category.id}>
                                    <button className="category-parent-btn" onClick={()=>toggleCategory(category.id)}>
                                        {category.name}
                                        <ChevronDown size={15}/>
                                    </button>
                                    {expandedCategories[category.id]&&(
                                        <div className="category-children">
                                            {renderChildren(category.children)}
                                        </div>
                                    )}

                                    <button className="category-view-all" onClick={()=>navigate(`/shop?category=${category.slug}`)}>
                                        View all {category.name}
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );

}

export default CategoryMenu;