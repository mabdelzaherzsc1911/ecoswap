// src/pages/AddItem.jsx
import React, { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchCategories, findCategoryByName } from "../services/ecoswapCategoriesApi";
import { getStoredAuthToken } from "../services/ecoswapAuthApi";
import {
  addItemMultipart,
  conditionLabelToItemConditionEnum,
  fetchMyItems,
  isLikelyUuid,
} from "../services/ecoswapItemsApi";
import "../AddItem.css";

function normalizeCondition(c) {
  if (!c) return "";
  const t = String(c).trim().toLowerCase();
  if (t.includes("like") && t.includes("new")) return "Like new";
  if (t === "good") return "Good";
  if (t === "used" || t.includes("used")) return "Used";
  if (t === "new") return "Like new";
  return String(c).trim();
}

// ── Jewelry / Watches split (الباك فيه كاتيجوري واحدة مدمجة) ──
function isCombinedJewelryWatch(name) {
  const s = String(name || "").toLowerCase();
  return s.includes("jewel") && s.includes("watch");
}
function looksLikeWatchTitle(t) {
  return String(t || "").toLowerCase().includes("watch");
}

function Modal({ iconType, title, message, buttons, onClose }) {
  return (
    <div style={{ position:"fixed",top:0,left:0,width:"100%",height:"100%",background:"rgba(0,0,0,0.45)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:9999,fontFamily:"Arial, sans-serif" }}>
      <div style={{ background:"#fff",borderRadius:16,padding:"36px 32px 28px",textAlign:"center",maxWidth:420,width:"90%",boxShadow:"0 8px 40px rgba(0,0,0,0.18)",position:"relative",animation:"modalPop .25s ease" }}>
        <style>{`@keyframes modalPop{from{opacity:0;transform:scale(0.85)}to{opacity:1;transform:scale(1)}}`}</style>
        <button onClick={onClose} style={{ position:"absolute",top:10,right:15,background:"none",border:"none",fontSize:26,color:"#aaa",cursor:"pointer",lineHeight:1 }}>&times;</button>
        {iconType === "warning" && (
          <div style={{ marginBottom:16,display:"flex",justifyContent:"center" }}>
            <svg width="64" height="64" viewBox="0 0 64 64">
              <polygon points="32,6 60,58 4,58" fill="#F5C518" stroke="#e6b800" strokeWidth="2" strokeLinejoin="round"/>
              <text x="32" y="50" textAnchor="middle" fontSize="28" fontWeight="bold" fill="#1a1a1a">!</text>
            </svg>
          </div>
        )}
        {iconType === "success" && (
          <div style={{ marginBottom:16,display:"flex",justifyContent:"center" }}>
            <svg width="64" height="64" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="30" fill="#4C8174"/>
              <polyline points="18,33 28,43 46,22" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        )}
        <h3 style={{ margin:"0 0 10px",fontSize:20,fontWeight:"bold",color:"#1a1a1a" }}>{title}</h3>
        <p style={{ fontSize:14,color:"#7F7F7F",lineHeight:1.6,margin:"0 auto",width:"100%" }}>{message}</p>
        {buttons && buttons.length > 0 && (
          <div style={{ display:"flex",gap:12,justifyContent:"center",marginTop:24 }}>
            {buttons.map((btn, i) => (
              <button key={i} onClick={btn.onClick} style={{ padding:"11px 28px",borderRadius:10,border:btn.outline?"2px solid #4C8174":"0",background:btn.outline?"#fff":"#4C8174",color:btn.outline?"#4C8174":"#fff",fontWeight:"bold",fontSize:14,cursor:"pointer",minWidth:130,fontFamily:"Arial, sans-serif" }}>
                {btn.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

async function previewsToFiles(previewUrls) {
  const files = [];
  for (let i = 0; i < previewUrls.length; i += 1) {
    const url = previewUrls[i];
    if (!url) continue;
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const blob = await res.blob();
      if (!blob.type.startsWith("image/")) continue;
      const ext = (blob.type.split("/")[1] || "jpg").replace("jpeg", "jpg");
      files.push(new File([blob], `photo-${i}.${ext}`, { type: blob.type }));
    } catch { /* skip */ }
  }
  return files;
}

export default function AddItem() {
  const { id: editRouteId } = useParams();
  const navigate = useNavigate();

  const [title,       setTitle]       = useState("");
  const [swapFor,     setSwapFor]     = useState("");
  const [location,    setLocation]    = useState("");
  const [description, setDescription] = useState("");
  const [condition,   setCondition]   = useState("");
  const [category,    setCategory]    = useState("");

  const [uploadedImages,  setUploadedImages]  = useState([null, null, null, null]);
  const [imageFiles,      setImageFiles]      = useState([null, null, null, null]);
  const [editingId,       setEditingId]       = useState(null);
  const [apiCategoryRows, setApiCategoryRows] = useState([]);

  useEffect(() => {
    fetchCategories()
      .then((rows) => setApiCategoryRows(Array.isArray(rows) ? rows : []))
      .catch(() => setApiCategoryRows([]));
  }, []);

  useEffect(() => {
   if (!editRouteId) {
    setEditingId(null);
    return;
}
    let cancelled = false;
    (async () => {
      try {
        const row = await fetchMyItems(editRouteId);
        if (cancelled) return;
        setEditingId(row.id);
        setTitle(row.title || "");
        setSwapFor(row.swapPerformance || "Very Good");
        setLocation(row.location || "");
        setDescription(row.description || "");
        setCondition(normalizeCondition(row.condition));
        {
          const catName = row.categoryName || row.category || "";
          if (isCombinedJewelryWatch(catName)) {
            setCategory(looksLikeWatchTitle(row.title) ? "Watches" : "Jewelry");
          } else {
            setCategory(catName);
          }
        }
        const imgs = (row.images || []).filter(Boolean).slice(0, 4);
        const padded = [...imgs, null, null, null, null].slice(0, 4);
        setUploadedImages(padded);
        setImageFiles([null, null, null, null]);
      } catch {
        if (!cancelled) {
          setEditingId(null);
          setTitle(""); setSwapFor(""); setLocation("");
          setDescription(""); setCondition(""); setCategory("");
          setUploadedImages([null, null, null, null]);
          setImageFiles([null, null, null, null]);
        }
      }
    })();
    return () => { cancelled = true; };
  }, [editRouteId]);

  const [dragOverIndex, setDragOverIndex] = useState(null);
  const dragFromIndex  = useRef(null);
  const [modal, setModal] = useState(null);
  const browseInputRef = useRef(null);
  const slotInputRef   = useRef(null);
  const slotClickIndex = useRef(null);

  const handleBrowse = () => browseInputRef.current.click();

  const handleBrowseChange = (e) => {
    const files = Array.from(e.target.files).slice(0, 4);
    const newImages = [...uploadedImages];
    const newFiles  = [...imageFiles];
    files.forEach((file, i) => { newImages[i] = URL.createObjectURL(file); newFiles[i] = file; });
    setUploadedImages(newImages); setImageFiles(newFiles);
    e.target.value = "";
  };

  const handleSlotClick = (index) => {
    if (uploadedImages[index] && editingId == null) return;
    slotClickIndex.current = index;
    slotInputRef.current.click();
  };

  const handleSlotInputChange = (e) => {
    if (e.target.files[0] && slotClickIndex.current !== null) {
      const newImages = [...uploadedImages];
      const newFiles  = [...imageFiles];
      const file = e.target.files[0];
      newImages[slotClickIndex.current] = URL.createObjectURL(file);
      newFiles[slotClickIndex.current]  = file;
      setUploadedImages(newImages); setImageFiles(newFiles);
    }
    e.target.value = "";
    slotClickIndex.current = null;
  };

  const handleDeleteImage = (index) => {
    const newImages = [...uploadedImages];
    const newFiles  = [...imageFiles];
    newImages[index] = null; newFiles[index] = null;
    setUploadedImages(newImages); setImageFiles(newFiles);
  };

  const handleDragStart = (e, index) => { dragFromIndex.current = index; e.dataTransfer.effectAllowed = "move"; };
  const handleDragOver  = (e, index) => { e.preventDefault(); setDragOverIndex(index); };
  const handleDragLeave = () => setDragOverIndex(null);

  const handleDrop = (e, slotIndex) => {
    e.preventDefault(); setDragOverIndex(null);
    if (dragFromIndex.current !== null && dragFromIndex.current !== slotIndex) {
      const newImages = [...uploadedImages]; const newFiles = [...imageFiles];
      newImages[slotIndex]             = newImages[dragFromIndex.current];
      newFiles[slotIndex]              = newFiles[dragFromIndex.current];
      newImages[dragFromIndex.current] = null;
      newFiles[dragFromIndex.current]  = null;
      setUploadedImages(newImages); setImageFiles(newFiles);
      dragFromIndex.current = null; return;
    }
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith("image/")).slice(0, 4);
    if (files.length === 0) return;
    const newImages = [...uploadedImages]; const newFiles = [...imageFiles];
    if (files.length === 1) {
      newImages[slotIndex] = URL.createObjectURL(files[0]); newFiles[slotIndex] = files[0];
    } else {
      files.forEach((file, i) => { newImages[i] = URL.createObjectURL(file); newFiles[i] = file; });
    }
    setUploadedImages(newImages); setImageFiles(newFiles);
  };

  const validateForm = () => {
    if (!title.trim())       { alert("Title is required");            return false; }
    if (!category)           { alert("Please choose a category");     return false; }
    if (!swapFor.trim())     { alert("Swap performance is required"); return false; }
    if (!location.trim())    { alert("Location is required");         return false; }
    if (!condition)          { alert("Please select a condition");    return false; }
    if (!description.trim()) { alert("Description is required");      return false; }
    const fileCount = imageFiles.filter((f) => f instanceof File).length;
    const isEditing = editingId != null && isLikelyUuid(String(editingId));
    if (isEditing) {
      const hasPreview = uploadedImages.filter((img) => img !== null).length > 0;
      if (fileCount < 1 && !hasPreview) { alert("Keep at least one product photo to save your changes."); return false; }
      return true;
    }
    const token = getStoredAuthToken();
    if (!editingId && token) {
      if (fileCount < 1) { alert(`Please upload at least one image file for the server (${fileCount}/1).`); return false; }
    } else {
      const uploaded = uploadedImages.filter((img) => img !== null).length;
      if (uploaded < 4) { alert(`Please upload all 4 photos (${uploaded}/4 uploaded)`); return false; }
    }
    return true;
  };

  const saveItemToServer = async () => {
    const authUser = JSON.parse(localStorage.getItem("ecoswap_user") || "null");
    const userId = authUser?.id ?? "";
    if (!userId) {
      alert("Please sign in again so your user id is available for the new listing.");
      return;
    }

    let files = imageFiles.filter((f) => f instanceof File);
    if (files.length < 1) files = await previewsToFiles(uploadedImages.filter(Boolean));
    if (files.length < 1) {
      alert("Select at least one image file to upload.");
      return;
    }

    const payload = {
      userId,
      title,
      category,
      swapPerformance: swapFor.trim() || "Very Good",
      location,
      condition,
      description,
      imageFiles: files,
    };

    const result = await addItemMultipart(payload);
    resetForm();
    navigate("/my-profile", { replace: true, state: result ? { addedItem: result } : {} });
  };

  const handleSubmit = () => {
    if (!getStoredAuthToken()) { window.alert("Please sign in to add items."); navigate("/login"); return; }
    if (!validateForm()) return;
    (async () => {
      try { await saveItemToServer(); }
      catch (e) { window.alert(e?.message || "Could not add item."); }
    })();
  };

  const handleCancel = () => {
    const hasData = title.trim() || swapFor.trim() || location.trim() ||
      description.trim() || category || condition || uploadedImages.some(img => img !== null);
    if (!hasData) { resetForm(); return; }
    setModal({
      iconType: "warning",
      title: "Are you sure?",
      message: "All the data you entered will be lost.",
      buttons: [
        { label: "Yes, Cancel",      onClick: () => { resetForm(); setModal(null); } },
        { label: "No, Keep Editing", outline: true, onClick: () => setModal(null) },
      ],
    });
  };

  const resetForm = () => {
    setTitle(""); setSwapFor(""); setLocation("");
    setDescription(""); setCondition(""); setCategory("");
    setUploadedImages([null, null, null, null]);
    setImageFiles([null, null, null, null]);
    setEditingId(null);
    if (editRouteId) navigate("/add-item", { replace: true });
  };

  return (
    <div style={{ fontFamily: "Arial, sans-serif" }}>
      {modal && <Modal {...modal} onClose={() => setModal(null)} />}

      <input ref={browseInputRef} type="file" accept="image/*" multiple style={{ display:"none" }} onChange={handleBrowseChange} />
      <input ref={slotInputRef}   type="file" accept="image/*"          style={{ display:"none" }} onChange={handleSlotInputChange} />

      <div className="main-container">

        {/* ── Left: Form ── */}
        <div className="div1">
          <span className="sp1"><b>{editingId != null ? "Edit your listing" : "Add items to swap"}</b></span><br />
          <span className="sp2">
            {editingId != null
              ? "Update the details below and save. (Changing the photo isn't available yet.)"
              : "Fill the details below — photos and clear descriptions help get faster swap."}
          </span>
          <br /><br />

          <form onSubmit={(e) => e.preventDefault()}>
            <label>Title</label><br />
            <input className="inp1" type="text" placeholder="e.g.black lightweight glasses" value={title} onChange={(e) => setTitle(e.target.value)} />

            <label>Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option hidden value="">Select Category</option>
              {apiCategoryRows
                .flatMap((c) =>
                  isCombinedJewelryWatch(c.name)
                    ? [
                        { key: "Jewelry", value: "Jewelry" },
                        { key: "Watches", value: "Watches" },
                      ]
                    : [{ key: c.id ?? c.name, value: c.name }]
                )
                .map((opt) => (
                  <option key={opt.key} value={opt.value}>{opt.value}</option>
                ))}
            </select><br />

            <label>Swap Performance</label>
            <input className="inp1" type="text" placeholder="e.g.phone case" value={swapFor} onChange={(e) => setSwapFor(e.target.value)} />

            <label>Location</label>
            <input className="inp1" type="text" placeholder="City,Neighborhood(e.g.giza,cairo)" value={location} onChange={(e) => setLocation(e.target.value)} />

            <label>Condition</label><br /><br />
            <label style={{ fontWeight:"normal" }}>
              <input type="radio" name="condition" checked={condition === "Like new"} onChange={() => setCondition("Like new")} />{" "}Like new
            </label>
            &nbsp;&nbsp;&nbsp;&nbsp;
            <label style={{ fontWeight:"normal" }}>
              <input type="radio" name="condition" checked={condition === "Good"} onChange={() => setCondition("Good")} />{" "}Good
            </label>
            &nbsp;&nbsp;&nbsp;&nbsp;
            <label style={{ fontWeight:"normal" }}>
              <input type="radio" name="condition" checked={condition === "Used"} onChange={() => setCondition("Used")} />{" "}Used
            </label>
            <br /><br />

            <label>Description</label><br /><br />
            <textarea rows="8" cols="80" placeholder="Describe condition..." value={description} onChange={(e) => setDescription(e.target.value)} />

            <button className="btn1" onClick={handleSubmit}>{editingId != null ? "Save changes" : "Add Item"}</button>
            <button className="btn2" onClick={handleCancel}>Cancel</button>
          </form>
        </div>

        {/* ── Right: Image Upload ── */}
        <div className="image-section">
          <div
            className="div2"
            onDragOver={(e) => handleDragOver(e, 0)} onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, 0)} onClick={() => handleSlotClick(0)}
            style={{ border:dragOverIndex===0?"2px dashed #4C8174":"", opacity:dragOverIndex===0?0.8:1, padding:uploadedImages[0]?0:undefined, overflow:"hidden", position:"relative", cursor:uploadedImages[0]?"default":"pointer" }}
          >
            {uploadedImages[0] ? (
              <>
                <img src={uploadedImages[0]} draggable onDragStart={(e) => handleDragStart(e, 0)}
                  style={{ width:"100%",height:"100%",objectFit:"cover",borderRadius:15,display:"block",cursor:"grab" }} alt="uploaded" />
                <button onClick={(e) => { e.stopPropagation(); handleDeleteImage(0); }}
                  style={{ position:"absolute",top:6,right:8,background:"rgba(0,0,0,0.55)",color:"#fff",border:"none",borderRadius:"50%",width:24,height:24,cursor:"pointer",fontSize:13,lineHeight:"24px",textAlign:"center",padding:0 }}>✕</button>
              </>
            ) : (
              <>
                <p className="p2">Drag & drop images here <br /><br /><u>OR</u></p><br />
                <button className="btn3" onClick={(e) => { e.stopPropagation(); handleBrowse(); }}>Browser</button>
              </>
            )}
          </div>

          <div className="side-images">
            {[1, 2, 3].map((slotIndex) => (
              <div key={slotIndex} className={`div${slotIndex + 2}`}
                onClick={() => handleSlotClick(slotIndex)}
                onDragOver={(e) => handleDragOver(e, slotIndex)} onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, slotIndex)}
                style={{ border:dragOverIndex===slotIndex?"2px dashed #4C8174":"", opacity:dragOverIndex===slotIndex?0.8:1, padding:uploadedImages[slotIndex]?0:undefined, overflow:"hidden", position:"relative", cursor:uploadedImages[slotIndex]?"default":"pointer" }}
              >
                {uploadedImages[slotIndex] ? (
                  <>
                    <img src={uploadedImages[slotIndex]} draggable onDragStart={(e) => handleDragStart(e, slotIndex)}
                      style={{ width:"100%",height:"100%",objectFit:"cover",borderRadius:15,display:"block",cursor:"grab" }} alt="uploaded" />
                    <button onClick={(e) => { e.stopPropagation(); handleDeleteImage(slotIndex); }}
                      style={{ position:"absolute",top:6,right:8,background:"rgba(0,0,0,0.55)",color:"#fff",border:"none",borderRadius:"50%",width:24,height:24,cursor:"pointer",fontSize:13,lineHeight:"24px",textAlign:"center",padding:0 }}>✕</button>
                  </>
                ) : (
                  <span>Photo</span>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
