import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import PolicyViewer from "./PolicyViewer";
import UploadModal from "./UploadModal";
import { useLoader } from "../contexts/LoaderContext";
import images from "../assets/imagePath";

const IsoPolicy = () => {
  const [activeTab, setActiveTab] = useState("HR");
  const [showUploadModal, setShowUploadModal] = useState(false);
  const { showLoader, hideLoader } = useLoader();
  const [tabDoc, setTabDoc] = useState({
    HR: [],
    Operational: [],
    "Information Security": [],
    Admin: [],
    IT: [],
  });

  // ✅ Fetch existing documents from backend on mount
  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        showLoader("Loading...");
        const res = await fetch("http://localhost:5000/api/documents");
        const data = await res.json();

        // Ensure all tabs exist to prevent undefined
        setTabDoc({
          HR: data.HR || [],
          Operational: data.Operational || [],
          "Information Security": data["Information Security"] || [],
          Admin: data.Admin || [],
          IT: data.IT || [],
        });
      } catch (error) {
        console.error("Error fetching documents", error);
      } finally {
        hideLoader(); // Hide loader
      }
    };

    fetchDocuments();
  }, []);

  // ✅ Handles upload form submission
  const handleUploadSubmit = async (filesWithMeta) => {
    const formData = new FormData();

    filesWithMeta.forEach((item, index) => {
      // 👇 append file
      formData.append("files", item.file);

      // 👇 append metadata individually, keep index aligned
      formData.append(`team_${index}`, item.team);
      formData.append(`heading_${index}`, item.heading);
      formData.append(`subheading_${index}`, item.subheading || "");
    });

    try {
      showLoader("Loading..."); // Show loader
      const res = await fetch("http://localhost:5000/api/documents/upload", {
        method: "POST",
        body: formData,
      });

      const result = await res.json();
      if (result.success) {
        // Refresh list
        const updatedRes = await fetch("http://localhost:5000/api/documents");
        const updatedData = await updatedRes.json();
        setTabDoc(updatedData); // no need to spread, just replace
      }
    } catch (err) {
      console.error("Upload failed", err);
    } finally {
      hideLoader(); // Hide loader
    }
  };

  // ✅ Handles document deletion
  const handleDeleteDoc = async (id) => {
    try {
      showLoader("Loading..."); // Show loader
      const res = await fetch(`http://localhost:5000/api/documents/${id}`, {
        method: "DELETE",
      });
      const result = await res.json();
      if (result.message) {
        // Remove document locally after successful deletion from backend
        const updatedDocuments = { ...tabDoc };
        Object.keys(updatedDocuments).forEach((key) => {
          updatedDocuments[key] = updatedDocuments[key].filter(
            (doc) => doc.id !== id
          );
        });
        setTabDoc(updatedDocuments);
      }
    } catch (error) {
      console.error("Delete failed", error);
    } finally {
      hideLoader(); // Hide loader
    }
  };

  const addDisplayIds = (docs = []) => {
    return docs.map((doc, index) => ({ ...doc, displayId: index + 1 }));
  };

  const tabContents = {
    HR: (
      <PolicyViewer
        initialDocuments={addDisplayIds(tabDoc.HR)}
        onDeleteDoc={handleDeleteDoc}
      />
    ),
    Operational: (
      <PolicyViewer
        initialDocuments={addDisplayIds(tabDoc.Operational)}
        onDeleteDoc={handleDeleteDoc}
      />
    ),
    "Information Security": (
      <PolicyViewer
        initialDocuments={addDisplayIds(tabDoc["Information Security"])}
        onDeleteDoc={handleDeleteDoc}
      />
    ),
    Admin: (
      <PolicyViewer
        initialDocuments={addDisplayIds(tabDoc.Admin)}
        onDeleteDoc={handleDeleteDoc}
      />
    ),
    IT: (
      <PolicyViewer
        initialDocuments={addDisplayIds(tabDoc.IT)}
        onDeleteDoc={handleDeleteDoc}
      />
    ),
  };

  const isoBtns = () => {
    const btns = ["HR", "Operational", "Information Security", "Admin", "IT"];
    return (
      <div className="w-[50%] flex justify-between mx-10">
        {btns.map((btn) => (
          <motion.button
            key={btn}
            className={activeTab === btn ? "iso_active-btn" : "iso_btn"}
            onClick={() => setActiveTab(btn)}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 10 }}
          >
            {btn}
          </motion.button>
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div className="relative overflow-auto h-[90%]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 p-6 overflow-auto"
          >
            {tabContents[activeTab]}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="h-[10%] w-full flex justify-between items-end">
        {isoBtns()}
        <div className="w-[8%] flex justify-center">
          <div className="relative flex justify-between bg-[#BA7C3C] dark:bg-[#375176] py-1 px-3 rounded-full">
            <button
              className="cursor-pointer"
              title="Upload Data"
              aria-label="Fourth action"
              onClick={() => setShowUploadModal(true)}
            >
              <img src={images.bot_ico_4} alt="Upload icon" />
            </button>
            {showUploadModal && (
              <UploadModal
                onClose={() => setShowUploadModal(false)}
                onSubmit={handleUploadSubmit}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default IsoPolicy;
