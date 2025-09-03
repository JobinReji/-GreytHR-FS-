import { useState, useRef } from "react";
import { useLoader } from "../contexts/LoaderContext";
import images from "../assets/imagePath";
import axios from "axios";
export default function OrgChart() {
  const [currentImage, setCurrentImage] = useState(
    "http://localhost:5000/orgChart/orgchart.png"
  );
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const { showLoader, hideLoader } = useLoader();

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    handleUploadData(e.target.files[0]); // auto upload after select
  };

  const handleUploadData = async (selectedFile) => {
    if (!selectedFile) return alert("Please select a file");

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      showLoader("Loading..."); // Show loader
      const res = await axios.post(
        "http://localhost:5000/api/orgChart",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      setCurrentImage(
        `http://localhost:5000/orgChart/orgchart.png?${Date.now()}`
      );
    } catch (err) {
      console.error("Error uploading:", err);
    } finally {
      hideLoader(); // Hide loader
    }
  };

  // const handleImageUpload = (event) => {
  //   const file = event.target.files[0];
  //   if (file) {
  //     if (!file.type.match("image.*")) {
  //       alert("Please select a valid image file.");
  //       return;
  //     }
  //     const reader = new FileReader();
  //     reader.onload = (e) => {
  //       setCurrentImage(e.target.result);
  //     };
  //     reader.readAsDataURL(file);
  //   }
  // };

  const handleButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };
  return (
    <>
      <div className="flex justify-center h-full w-full relative">
        <div className="flex justify-center items-center h-full w-[98%]">
          <img src={currentImage} alt="Org Chart" className="w-full h-auto" />
        </div>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleUploadData}
          accept="image/*"
          className="hidden"
        />
      </div>
      <div className="flex justify-center absolute overflow-hidden bottom-0 -right-18">
        <div className="relative flex justify-between bg-[#BA7C3C] dark:bg-[#375176] py-1 px-3 rounded-full">
          {/* hidden input */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".png"
            style={{ display: "none" }}
          />
          {/* your existing butto */}
          <button
            className="cursor-pointer"
            title="Upload Image"
            aria-label="Fourth action"
            onClick={() => fileInputRef.current.click()} // open file dialog
          >
            <img src={images.bot_ico_4} alt="Fourth action icon" />
          </button>
        </div>
      </div>
    </>
  );
}
