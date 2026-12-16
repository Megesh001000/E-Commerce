import { useState,useEffect } from "react";
import { ChevronRight,ChevronDown,LoaderCircle } from "lucide-react";
import {useNavigate} from "react-router-dom"

const API_URL = "http://127.0.0.1:8000/api/categories/";
const BACKEND_URL="http://127.0.0.1:8000";

const getImageUrl=(image)=>{
    if (!image) return null;
    if (image.startsWith("http")){
        return image;
    }
    return `${BACKEND_URL}/${image.replace(/^\/+/, "")}`;
    // return image.startsWith("http")?image:`${BACKEND_URL}${image}`
}
// const getCategoryIcon=(name=" ")=>{
//     const value=name.toLowerCase();
// }

function Categories(){
    const [categories,setCategories]=useState([]);
    const [selectedCategory,setSelectedCategory]=useState(null);
    const [expandedCategories,setExpandedCategories]=useState({});
    const [loading,setLoading]=useState(true);
    const [error,setError]=useState("");
    const navigate=useNavigate();

    useEffect(()=>{
       const fetchCategories=async ()=>{
            try{
                const response=await fetch(API_URL);

                if (!response.ok){
                    throw new Error("Unable to load categories");
                }
                const data=await response.json();

                const categoryList=data.results ?? data;
                setCategories(categoryList)

            }catch (err) {
                console.error("Category fetch error:", err);
                setError("Unable to load categories. Please try again.");
            } finally {
                setLoading(false);
            }
        };
        fetchCategories();
    },[]);
    const toggleCategory=(id)=>{
        setExpandedCategories(prev=>({
            ...prev,
            [id]:!prev[id]
        }));
    };
    
    const findCategoryByid=(items,id)=>{
        for (const category of items){
            if(category.id===id){
                return category;
            } 
            if(category.children?.length>0){
                const found=findCategoryByid(category.children,id);
                if(found){
                    return found;
                } 
            }
        }
        return null;
    }

    const parentCategory=selectedCategory?findCategoryByid(categories,selectedCategory.parent):null;
    const handleCategoryClick =(category)=>{
        setSelectedCategory(category);
        if(category.children?.length>0){
            setExpandedCategories(prev=>({
                ...prev,
                [category.id]:true
            }));
        }else{
            navigate(`/shop?category=${encodeURIComponent(category.slug)}`);
      
        }
    };

    const renderSidebar=(items,level=0)=>{
        return items.map(category=>{
            const hasChildren=category.children?.length>0;
            const isExpanded=expandedCategories[category.id];
            const isSelected=selectedCategory?.id===category.id;

            return (
                <div className="category-sidebar-item" key={category.id}>
                    <div className={`category-sidebar-row ${isSelected ?"category":""}`}>
                        <button 
                            className="category-sidebar-name"
                            style={{paddingLeft:`${12+level*16}px`}}
                            onClick={()=>handleCategoryClick(category)}
                            >
                                {category.name}
                        </button>
                        {hasChildren&&(
                            <button
                                className="category-sidebar-toggle"
                                onClick={()=>toggleCategory(category.id)}
                                aria-label={`Toggle ${category.name}`}
                            >
                                
                                {isExpanded?<ChevronDown size={16}/>:<ChevronRight size={16}/>}

                            </button>
                           
                        )}
                    </div>
                    {hasChildren && isExpanded && (
                        <div className="category-sidebar-children">
                            {renderSidebar(category.children, level + 1)}
                        </div>
                    )}
                </div>
            )
        });
    };

    const displayedCategories=selectedCategory ? selectedCategory.children?? []:categories;

    return(
        <main className="categories-page">
            <div className="container">
                <div className="categories-heading">
                    <h1>Shop by Category</h1>
                    <p>Explore our collections and find what you love.</p>
                    {loading ?(
                        <div className="categories-loading">
                            <LoaderCircle className="loading-icon" size={28}/>
                            <p>Loading categories...</p>
                        </div>
                    ):error?(
                        <div className="categories-error">
                            {error}
                        </div>
                    ):(
                        <div className="categories-layout">
                            <aside className="categories-sidebar">
                                <h2>Categories</h2>
                                <button className={`categories-sidebar-all ${!selectedCategory ?"selected":""}`} onClick={()=>setSelectedCategory(null)}>
                                    All Categories
                                </button>
                                <div className="category-sidebar-list">
                                    {renderSidebar(categories)}
                                </div>
                            </aside>

                            <section className="categories-content">
                                <div className="categories-content-header">
                                    <div>
                                        <h2>
                                            {selectedCategory?.name ||"All Categories"}
                                        </h2>
                                        <p>
                                            {selectedCategory
                                                ? "Explore available subcategories"
                                                : "Shop by category"}
                                        </p>
                                    </div>
                                    {selectedCategory &&(
                                        <button 
                                            className="category-back-btn"
                                            onClick={()=>{
                                                const parent=findCategoryByid(categories,selectedCategory.parent)
                                                setSelectedCategory(parent);
                                            }}
                                        >
                                            <ChevronRight size={16}/>
                                            Back to {
                                                findCategoryByid(
                                                    categories,
                                                    selectedCategory.parent
                                                )?.name||"All Categories"
                                            }

                                        </button>
                                    )}
                                </div>
                                {displayedCategories.length>0?(
                                    <div className="category-image-grid">
                                        {displayedCategories.map(category=>(
                                            <button className="category-image-card" key={category.id} onClick={()=>handleCategoryClick(category)}>
                                                <div className="categories-thumbnail">
                                                    {category.image?(
                                                        <img src={getImageUrl(category.image)} alt={category.name} />
                                                    ):(
                                                        <div className="category-image-placeholder">
                                                            No image
                                                        </div>
                                                    )}
                                                </div>
                                                <span>{category.name}</span>

                                            </button>

                                        ))}
                                        {selectedCategory &&(
                                            <button className="category-back-btn" onClick={()=>selectedCategory(parentCategory)}>
                                                 Back to {parentCategory?.name || "All Categories"}
                                            </button>
                                        )}
                                    </div>
                                ):( <p className="categories-empty">
                                        No subcategories available.
                                    </p>
                                )}
                            </section>
                        </div>
                    )}
                </div>
            </div>
        </main>
    )
}


export default Categories;