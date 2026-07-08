import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Heart, Download, Star, Share2, MessageCircle, FileText, Calendar, User } from 'lucide-react';

const ResourceDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    fetchResource();
  }, [id]);

  const fetchResource = async () => {
    try {
      const docRef = doc(db, 'resources', id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setResource({ id: docSnap.id, ...docSnap.data() });
      } else {
        console.log("No such document!");
      }
    } catch (error) {
      console.error("Error fetching document:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (!resource) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
        <FileText className="h-16 w-16 text-slate-300 mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Resource Not Found</h2>
        <p className="text-slate-500 mb-6">The activity you are looking for might have been removed.</p>
        <Link to="/explore" className="px-6 py-3 bg-primary-500 text-white rounded-full font-medium hover:bg-primary-600 transition-colors">
          Back to Explore
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-8 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back Navigation */}
        <div className="mb-6">
          <Link to="/explore" className="inline-flex items-center text-slate-500 hover:text-primary-600 font-medium transition-colors">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Resources
          </Link>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          
          {/* Header Image/Preview area */}
          <div className="h-64 md:h-96 bg-slate-200 relative w-full">
            {resource.thumbnailUrl ? (
              <img src={resource.thumbnailUrl} alt={resource.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-primary-50">
                <FileText className="h-24 w-24 text-primary-200" />
              </div>
            )}
            <div className="absolute top-4 left-4 flex gap-2">
              <span className="px-4 py-1.5 bg-white/90 backdrop-blur text-sm font-bold text-primary-700 rounded-full shadow-md">
                {resource.category || 'Activity'}
              </span>
              <span className="px-4 py-1.5 bg-slate-900/80 backdrop-blur text-sm font-bold text-white rounded-full shadow-md">
                {resource.ageGroup || 'All Ages'}
              </span>
            </div>
          </div>

          {/* Content Area */}
          <div className="p-6 md:p-10">
            <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-6 mb-8">
              <div className="flex-grow">
                <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">{resource.title}</h1>
                
                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 mb-6">
                  <div className="flex items-center">
                    <User className="h-4 w-4 mr-1.5" />
                    <span>{resource.authorEmail || 'Verified Educator'}</span>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1.5" />
                    <span>{resource.createdAt ? new Date(resource.createdAt.toDate()).toLocaleDateString() : 'Recent'}</span>
                  </div>
                  <div className="flex items-center text-yellow-500">
                    <Star className="h-4 w-4 fill-current mr-1.5" />
                    <span className="font-medium text-slate-700">{resource.rating || '4.9'} (128 reviews)</span>
                  </div>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex gap-3 shrink-0">
                <button 
                  onClick={() => setIsFavorite(!isFavorite)}
                  className={`p-3 rounded-xl border flex items-center justify-center transition-colors ${
                    isFavorite ? 'bg-red-50 border-red-200 text-red-500' : 'bg-white border-slate-200 text-slate-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50'
                  }`}
                >
                  <Heart className={`h-6 w-6 ${isFavorite ? 'fill-current' : ''}`} />
                </button>
                <button className="p-3 rounded-xl border border-slate-200 bg-white text-slate-400 hover:text-primary-500 hover:border-primary-200 hover:bg-primary-50 flex items-center justify-center transition-colors">
                  <Share2 className="h-6 w-6" />
                </button>
                <a 
                  href={resource.downloadUrl || '#'}
                  className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold flex items-center justify-center shadow-md transition-colors"
                >
                  <Download className="h-5 w-5 mr-2" />
                  Download
                </a>
              </div>
            </div>

            <div className="prose prose-slate max-w-none mb-12">
              <h3 className="text-xl font-bold text-slate-900 mb-4">Description</h3>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                {resource.description}
              </p>
            </div>

            {/* Tags area */}
            <div className="mb-10 pt-6 border-t border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 mb-3 uppercase tracking-wider">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {['Preschool', resource.category, 'Printable', resource.ageGroup].filter(Boolean).map((tag, index) => (
                  <span key={index} className="px-3 py-1 bg-slate-100 text-slate-600 text-sm rounded-lg">
                    #{tag.replace(/\s+/g, '')}
                  </span>
                ))}
              </div>
            </div>

            {/* Comments/Feedback Placeholder */}
            <div className="pt-8 border-t border-slate-100">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-slate-900 flex items-center">
                  <MessageCircle className="h-5 w-5 mr-2 text-primary-500" />
                  Feedback & Comments
                </h3>
                <button className="text-primary-600 font-medium text-sm hover:text-primary-700">Write a review</button>
              </div>
              
              <div className="bg-slate-50 p-6 rounded-2xl text-center border border-slate-100">
                <p className="text-slate-500 text-sm">Comments are loading or no comments yet. Be the first to leave a review!</p>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default ResourceDetail;
