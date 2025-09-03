import { useState } from "react";

const UploadModal = ({ onClose, onSubmit }) => {
  const [selectedFiles, setSelectedFiles] = useState([]);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files).map((file) => ({
      file,
      team: "HR",
      heading: "",
      subheading: "",
    }));
    setSelectedFiles(files);
  };

  const handleInputChange = (index, field, value) => {
    const updatedFiles = [...selectedFiles];
    updatedFiles[index][field] = value;
    setSelectedFiles(updatedFiles);
  };

  const handleSubmit = () => {
    if (selectedFiles.length === 0) {
      alert("Please select files to upload.");
      return;
    }
    const allFieldsFilled = selectedFiles.every(
      (item) => item.heading && item.subheading && item.team
    );
    if (!allFieldsFilled) {
      alert("Please fill in all details for each file.");
      return;
    }
    onSubmit(selectedFiles);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg w-[600px] max-h-[80vh] overflow-y-auto p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Upload Documents</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-red-500">&times;</button>
        </div>

        <input
          type="file"
          accept="application/pdf"
          multiple
          onChange={handleFileChange}
          className="w-full mb-4"
        />

        {selectedFiles.map((doc, index) => (
          <div key={index} className="mb-4 border p-3 rounded-lg bg-gray-100 dark:bg-gray-700">
            <p className="font-medium text-sm mb-2 text-gray-800 dark:text-white">
              📄 {doc.file.name}
            </p>

            <label className="text-sm text-gray-700 dark:text-gray-200">Team:</label>
            <select
              value={doc.team}
              onChange={(e) => handleInputChange(index, "team", e.target.value)}
              className="block w-full mt-1 mb-2 p-1 rounded border dark:bg-gray-800 dark:text-white"
            >
              {["HR", "Operational", "Information Security", "Admin", "IT"].map((team) => (
                <option key={team} value={team}>
                  {team}
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder="Heading"
              className="w-full p-2 mb-2 rounded border dark:bg-gray-800 dark:text-white"
              value={doc.heading}
              onChange={(e) => handleInputChange(index, "heading", e.target.value)}
            />
            <input
              type="text"
              placeholder="Subheading"
              className="w-full p-2 rounded border dark:bg-gray-800 dark:text-white"
              value={doc.subheading}
              onChange={(e) => handleInputChange(index, "subheading", e.target.value)}
            />
          </div>
        ))}

        <div className="flex justify-end gap-4 mt-4">
          <button
            onClick={handleSubmit}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Submit
          </button>
          <button
            onClick={onClose}
            className="bg-gray-300 dark:bg-gray-600 text-black dark:text-white px-4 py-2 rounded hover:bg-gray-400"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default UploadModal;
