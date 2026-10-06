import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { collection, query, where, getDocs, addDoc, serverTimestamp, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { Plus, BookOpen, CheckCircle, Tags } from 'lucide-react';
import { Link } from 'react-router-dom';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const [myResources, setMyResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchMyResources();
    }
  }, [user]);

  const fetchMyResources = async () => {
    try {
      const q = query(collection(db, 'resources'), where('authorId', '==', user.uid));
      const querySnapshot = await getDocs(q);
      const data = [];
      querySnapshot.forEach((doc) => {
        data.push({ id: doc.id, ...doc.data() });
      });
      setMyResources(data);
    } catch (error) {
      console.error("Error fetching my resources:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async (resourceId) => {
    try {
      await updateDoc(doc(db, 'resources', resourceId), { status: 'approved' });
      setMyResources(resources => resources.map(resource => (
        resource.id === resourceId ? { ...resource, status: 'approved' } : resource
      )));
    } catch (error) {
      console.error('Error publishing resource:', error);
      alert('Could not publish this activity. Please try again.');
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      alert("Please select a file to upload.");
      return;
    }

    const form = e.target;
    setUploading(true);
    
    try {
      // 1. Convert file to Base64
      const base64File = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = error => reject(error);
      });

      // 2. Upload to Google Drive via Apps Script
      const scriptUrl = import.meta.env.VITE_GOOGLE_APPS_SCRIPT_URL;
      
      let fileUrl = "#";
      let downloadUrl = "#";

      if (scriptUrl && scriptUrl !== "YOUR_SCRIPT_URL_HERE") {
        const response = await fetch(scriptUrl, {
          method: 'POST',
          // Omitting Content-Type header avoids CORS preflight issues with Google Apps Script
          body: JSON.stringify({
            fileName: file.name,
            mimeType: file.type,
            base64: base64File
          })
        });
        
        const text = await response.text();
        let result;
        try {
          result = JSON.parse(text);
        } catch (e) {
          console.error("Non-JSON response received:", text.substring(0, 200) + '...');
          if (text.toLowerCase().includes("<!doctype html>")) {
            throw new Error("Authentication Error: The Apps Script returned an HTML login page instead of JSON data. Please ensure your Google Apps Script deployment has 'Who has access' set to 'Anyone'.");
          }
          throw new Error("Invalid response format from server.");
        }

        
        if (result.status === "success") {
          fileUrl = result.fileUrl;
          downloadUrl = result.downloadUrl;
        } else {
          throw new Error(result.message || "Upload to Drive failed");
        }
      } else {
         console.warn("No Google Apps Script URL provided, falling back to mock URLs");
         fileUrl = "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=500&q=80";
      }

      // 3. Save metadata to Firestore
      await addDoc(collection(db, 'resources'), {
        title: form.title.value,
        description: form.description.value,
        category: form.category.value,
        ageGroup: form.ageGroup.value,
        authorId: user.uid,
        authorEmail: user.email,
        createdAt: serverTimestamp(),
        thumbnailUrl: fileUrl, 
        downloadUrl: downloadUrl,
        fileName: file.name,
        rating: 0,
        status: 'approved'
      });
      
      setShowUploadModal(false);
      setFile(null);
      fetchMyResources();
    } catch (error) {
      console.error("Error uploading resource:", error);
      let errMsg = error.message || "Failed to upload. Check console for details.";
      if (errMsg === "Failed to fetch") {
        errMsg = "Upload Failed (Failed to fetch).\n\nThis is typically a CORS error caused by Google redirecting the request to a login page because the script is private.\n\nTo fix this, please ensure your Google Apps Script Web App is deployed with:\n1. 'Execute as' set to 'Me'\n2. 'Who has access' set to 'Anyone' (not 'Only myself' or 'Anyone within southville.edu.ph').\n\nIf you are using a Google Workspace account, ensure public sharing outside your organization is allowed, or deploy the script using a personal @gmail.com account.";
      }
      alert(errMsg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Teacher Dashboard</h1>
            <p className="text-slate-500 mt-1">Welcome back, {user?.email}</p>
          </div>
          <button 
            onClick={() => setShowUploadModal(true)}
            className="flex items-center px-6 py-3 bg-primary-500 text-white rounded-full font-medium hover:bg-primary-600 shadow-md transition-colors"
          >
            <Plus className="h-5 w-5 mr-2" />
            Upload New Resource
          </button>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center">
            <div className="bg-blue-50 p-4 rounded-xl mr-4">
              <BookOpen className="h-8 w-8 text-blue-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">My Uploads</p>
              <p className="text-2xl font-bold text-slate-900">{myResources.length}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center">
            <div className="bg-green-50 p-4 rounded-xl mr-4">
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Published for Students</p>
              <p className="text-2xl font-bold text-slate-900">
                {myResources.filter(r => r.status === 'approved').length}
              </p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center">
            <div className="bg-yellow-50 p-4 rounded-xl mr-4">
              <Tags className="h-8 w-8 text-yellow-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Subjects</p>
              <p className="text-2xl font-bold text-slate-900">
                {new Set(myResources.map(resource => resource.category).filter(Boolean)).size}
              </p>
            </div>
          </div>
        </div>

        {/* My Resources List */}
        <h2 className="text-xl font-bold text-slate-900 mb-6">My Resources</h2>
        
        {loading ? (
          <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div></div>
        ) : myResources.length > 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <ul className="divide-y divide-slate-100">
              {myResources.map(resource => (
                <li key={resource.id} className="p-6 hover:bg-slate-50 transition-colors flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex items-center">
                    <div className="h-16 w-16 bg-slate-200 rounded-lg overflow-hidden flex-shrink-0 mr-4">
                      {resource.thumbnailUrl && <img src={resource.thumbnailUrl} alt="" className="h-full w-full object-cover" />}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        <Link to={`/resource/${resource.id}`} className="hover:text-primary-600">{resource.title}</Link>
                      </h3>
                      <div className="flex items-center text-sm text-slate-500 mt-1 space-x-3">
                        <span className="bg-slate-100 px-2 py-0.5 rounded text-xs font-medium">{resource.category}</span>
                        <span>{resource.ageGroup}</span>
                        <span className={`flex items-center text-xs font-medium px-2 py-0.5 rounded ${
                          resource.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {resource.status === 'approved' ? 'Live for students' : 'Needs publishing'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {resource.status !== 'approved' && (
                      <button
                        onClick={() => handlePublish(resource.id)}
                        className="px-3 py-2 text-sm text-white bg-primary-600 hover:bg-primary-700 rounded-lg font-medium"
                      >
                        Publish for students
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-100 shadow-sm">
            <BookOpen className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-900 mb-1">No resources yet</h3>
            <p className="text-slate-500 mb-4 text-sm">Upload your first activity for students to explore.</p>
            <button 
              onClick={() => setShowUploadModal(true)}
              className="px-4 py-2 bg-primary-100 text-primary-700 rounded-lg font-medium hover:bg-primary-200"
            >
              Upload Now
            </button>
          </div>
        )}

      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-slate-900 bg-opacity-75 transition-opacity backdrop-blur-sm" aria-hidden="true" onClick={() => setShowUploadModal(false)}></div>

            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

            <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <h3 className="text-xl leading-6 font-bold text-slate-900 mb-4" id="modal-title">
                  Upload New Resource
                </h3>
                <form onSubmit={handleUploadSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Title</label>
                    <input type="text" name="title" required className="mt-1 block w-full border-slate-300 rounded-xl py-2 px-3 border shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Description</label>
                    <textarea name="description" rows="3" required className="mt-1 block w-full border-slate-300 rounded-xl py-2 px-3 border shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm outline-none"></textarea>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700">Category</label>
                      <select name="category" className="mt-1 block w-full border-slate-300 rounded-xl py-2 px-3 border shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm outline-none bg-white">
                        <option>Math & Numbers</option>
                        <option>Reading & Phonics</option>
                        <option>Arts & Crafts</option>
                        <option>Science</option>
                        <option>Motor Skills</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700">Age Group</label>
                      <select name="ageGroup" className="mt-1 block w-full border-slate-300 rounded-xl py-2 px-3 border shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm outline-none bg-white">
                        <option>2-3 years</option>
                        <option>3-4 years</option>
                        <option>4-5 years</option>
                        <option>5-6 years</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">File Attachment</label>
                    <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 flex justify-center items-center flex-col bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer relative overflow-hidden">
                      <input 
                        type="file" 
                        required
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                        onChange={(e) => setFile(e.target.files[0])}
                      />
                      <Plus className="h-8 w-8 text-slate-400 mb-2" />
                      <span className="text-sm text-slate-500 text-center px-4">
                        {file ? <span className="font-medium text-primary-600">{file.name}</span> : "Click to browse or drag & drop"}
                      </span>
                      <span className="text-xs text-slate-400 mt-1">Any file up to 50MB</span>
                    </div>
                  </div>
                  <div className="mt-5 sm:mt-6 sm:flex sm:flex-row-reverse pt-4 border-t border-slate-100">
                    <button 
                      type="submit" 
                      disabled={uploading}
                      className="w-full inline-flex justify-center rounded-xl border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm transition-colors disabled:bg-primary-300 disabled:cursor-not-allowed"
                    >
                      {uploading ? (
                        <span className="flex items-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Uploading...
                        </span>
                      ) : "Upload Resource"}
                    </button>
                    <button 
                      type="button" 
                      disabled={uploading}
                      onClick={() => setShowUploadModal(false)} 
                      className="mt-3 w-full inline-flex justify-center rounded-xl border border-slate-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-slate-700 hover:bg-slate-50 focus:outline-none sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm transition-colors disabled:opacity-50"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default TeacherDashboard;
