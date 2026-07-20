import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

/** Legacy route — all listings go through the API on Add Item. */
export default function UpdateItem() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate("/add-item", { replace: true });
  }, [navigate]);

  return null;
}
