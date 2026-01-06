import React, { useState } from "react";
import videoLogo from "../assets/video.png";
import {
  Button,
  Card,
  Label,
  TextInput,
  Textarea,
  Select,
} from "flowbite-react";
import axios from "axios";
import toast from "react-hot-toast";

function VideoUpload() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [meta, setMeta] = useState({ title: "", description: "", category: "" });
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState("No file chosen");

  // Handle file input
  function handleFileChange(event) {
    if (event.target.files.length > 0) {
      const file = event.target.files[0];
      setSelectedFile(file);
      setFileName(file.name);
    } else {
      setSelectedFile(null);
      setFileName("No file chosen");
    }
  }

  // Handle text & select inputs
  function formFieldChange(event) {
    setMeta({
      ...meta,
      [event.target.name]: event.target.value,
    });
  }

  // Form submission
  function handleForm(e) {
    e.preventDefault();

    if (!meta.title.trim()) {
      toast.error("Please enter a title!");
      return;
    }

    if (!meta.description.trim()) {
      toast.error("Please enter a description!");
      return;
    }

    if (!meta.category) {
      toast.error("Please select a category!");
      return;
    }

    if (!selectedFile) {
      toast.error("Please select a video file!");
      return;
    }

    saveVideoToServer(meta, selectedFile);
  }

  // Reset form after upload
  function resetForm() {
    setMeta({ title: "", description: "", category: "" });
    setSelectedFile(null);
    setFileName("No file chosen");
    setProgress(0);
    setUploading(false);
  }

  // Upload to backend
  async function saveVideoToServer(videoMetaData, file) {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("title", videoMetaData.title);
      formData.append("description", videoMetaData.description);
      formData.append("category", videoMetaData.category);
      formData.append("file", file); // 👈 backend must handle this

      await axios.post("http://localhost:8080/api/v1/videos", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (progressEvent) => {
          const percent = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setProgress(percent);
        },
      });

      toast.success("File uploaded successfully!");
      resetForm();
    } catch (error) {
      console.error(error);
      setUploading(false);
      toast.error("File not uploaded!");
    }
  }

  return (
    <div className="bg-transparent dark:bg-gray-900 text-black dark:text-white flex flex-col items-center justify-center p-6">
      <Card className="w-full max-w-md p-6">
        <h1 className="text-xl font-semibold mb-4 text-center">Upload Memory</h1>

        <form noValidate className="flex flex-col space-y-6" onSubmit={handleForm}>
          {/* Title */}
          <div>
            <Label htmlFor="title" value="Memory Title" />
            <TextInput
              id="title"
              value={meta.title}
              onChange={formFieldChange}
              name="title"
              placeholder="Enter title"
              required
            />
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description" value="Memory Description" />
            <Textarea
              id="description"
              value={meta.description}
              onChange={formFieldChange}
              name="description"
              placeholder="Write description..."
              rows={4}
              required
            />
          </div>

          {/* Category Selector */}
          <div>
            <Label htmlFor="category" value="Select Category" />
            <Select
              id="category"
              name="category"
              value={meta.category}
              onChange={formFieldChange}
              required
            >
              <option value="">-- Select Category --</option>
              <option value="Comedy">Comedy</option>
              <option value="Business">Business</option>
              <option value="Education">Education</option>
              <option value="Hobbies">Hobbies</option>
              <option value="Government">Government</option>
              <option value="Technology">Technology</option>
            </Select>
          </div>

          {/* File Upload */}
          <div className="flex items-center space-x-5 justify-center">
            <img className="h-12 w-12 object-cover" src={videoLogo} alt="Upload Icon" />
            <div className="relative flex items-center space-x-4">
              <label
                htmlFor="file-upload"
                className="bg-gray-700 hover:bg-gray-800 text-white font-semibold py-2 px-6 rounded-lg shadow-md cursor-pointer transition"
              >
                Choose File
              </label>
              <input
                id="file-upload"
                type="file"
                accept="video/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <span className="text-gray-800 dark:text-gray-200">{fileName}</span>
            </div>
          </div>

          {/* Progress Bar */}
          {uploading && (
            <div className="w-full mt-4 min-h-[60px]">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-center">
                Uploading... {progress}%
              </p>
              <div className="w-full bg-gray-200 rounded-full h-4 dark:bg-gray-700 overflow-hidden">
                <div
                  className="h-4 bg-green-500 transition-all duration-500 ease-in-out"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="flex justify-center">
            <Button
              type="submit"
              disabled={uploading}
              className="mb-6 px-6 py-2 bg-[#00C853] hover:bg-[#00B34A] text-white font-semibold rounded-full shadow"
            >
              {uploading ? "Uploading..." : "Submit"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export default VideoUpload;
