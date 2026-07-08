import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { collection, query, limit, getDocs, orderBy, where, doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { Heart, Star, BookOpen, Calendar, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const ParentDashboard = () => {
  const { user } = useAuth();
  const [recentResources, setRecentResources] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecentResources();
  }, []);

  const fetchRecentResources = async () => {
    try {
      // Just fetching recent for simplicity in the demo
      const q = query(collection(db, 'resources'), orderBy('createdAt', 'desc'), limit(4));
      const querySnapshot = await getDocs(q);
      const data = [];
      querySnapshot.forEach((doc) => {
        data.push({ id: doc.id, ...doc.data() });
      });
      setRecentResources(data);
    } catch (error) {
      console.error("Error fetching resources:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleUpgrade = async (newRole) => {
    if (!user) return;
    try {
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, { role: newRole }, { merge: true });
      // The onSnapshot in AuthContext will automatically redirect them
    } catch (error) {
      console.error("Error updating role:", error);
      alert("Failed to update role. See console.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-extrabold text-slate-900">Parent Dashboard</h1>
          <p className="text-slate-500 mt-1">Hello, {user?.email}. Ready for some learning fun today?</p>
          
          {/* Temporary Dev Tool to upgrade role */}
          <div className="mt-4 p-4 bg-purple-50 rounded-xl border border-purple-100 flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-purple-800">Developer Tools</p>
              <p className="text-xs text-purple-600">Quickly test other dashboards without leaving the app.</p>
            </div>
            <div className="space-x-2">
              <button onClick={() => handleRoleUpgrade('teacher')} className="px-3 py-1.5 bg-white text-purple-700 text-sm font-medium rounded-lg border border-purple-200 hover:bg-purple-50 transition-colors">
                Become Teacher
              </button>
              <button onClick={() => handleRoleUpgrade('admin')} className="px-3 py-1.5 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 transition-colors">
                Become Admin
              </button>
            </div>
          </div>
        </div>

        {/* Weekly Theme Banner */}
        <div className="bg-gradient-to-r from-primary-500 to-secondary-500 rounded-3xl p-8 mb-10 text-white shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 opacity-20">
            <Calendar className="h-48 w-48" />
          </div>
          <div className="relative z-10 max-w-2xl">
            <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur rounded-full text-xs font-bold uppercase tracking-wider mb-4">
              This Week's Theme
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold mb-3">Spring & Nature</h2>
            <p className="text-primary-50 text-lg mb-6 leading-relaxed">
              Explore the outdoors! We have curated special activities focusing on plants, bugs, and the changing weather.
            </p>
            <Link to="/explore?category=Science" className="inline-flex items-center px-6 py-3 bg-white text-primary-600 rounded-full font-bold hover:bg-slate-50 transition-colors shadow-sm">
              Explore Theme Activities <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Sections Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
          
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Recent Additions */}
            <section>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-slate-900">New Activities</h3>
                <Link to="/explore" className="text-primary-600 hover:text-primary-700 font-medium text-sm">View all</Link>
              </div>
              
              {loading ? (
                <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div></div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {recentResources.map(resource => (
                    <div key={resource.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-lg transition-shadow group flex flex-col h-full">
                      <div className="h-40 bg-slate-200 relative overflow-hidden">
                        {resource.thumbnailUrl ? (
                          <img src={resource.thumbnailUrl} alt={resource.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-primary-50">
                            <BookOpen className="h-10 w-10 text-primary-200" />
                          </div>
                        )}
                      </div>
                      <div className="p-4 flex flex-col flex-grow">
                        <h4 className="font-bold text-slate-900 mb-1 line-clamp-1">{resource.title}</h4>
                        <p className="text-sm text-slate-500 mb-3 line-clamp-2 flex-grow">{resource.description}</p>
                        <div className="flex items-center justify-between mt-auto">
                          <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded">{resource.ageGroup}</span>
                          <Link to={`/resource/${resource.id}`} className="text-primary-600 hover:text-primary-700 font-medium text-sm">
                            View
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            
            {/* Quick Stats / Saved */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
                <Heart className="h-5 w-5 text-red-500 mr-2" />
                My Favorites
              </h3>
              
              <div className="space-y-4">
                {/* Dummy Favorites for Demo */}
                <div className="flex items-center p-3 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer border border-transparent hover:border-slate-100">
                  <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                    <span className="text-blue-500 font-bold text-lg">1</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-slate-900 line-clamp-1">Counting Apples</h4>
                    <p className="text-xs text-slate-500">Math • 3-4 yrs</p>
                  </div>
                </div>
                <div className="flex items-center p-3 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer border border-transparent hover:border-slate-100">
                  <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                    <span className="text-green-500 font-bold text-lg">A</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-slate-900 line-clamp-1">Alphabet Tracing</h4>
                    <p className="text-xs text-slate-500">Reading • 4-5 yrs</p>
                  </div>
                </div>
                
                <button className="w-full py-2 text-sm font-medium text-primary-600 hover:text-primary-700 text-center mt-2">
                  View all favorites
                </button>
              </div>
            </div>

            {/* Announcement */}
            <div className="bg-yellow-50 rounded-2xl border border-yellow-100 p-6">
              <h3 className="text-lg font-bold text-yellow-800 mb-2 flex items-center">
                <Star className="h-5 w-5 text-yellow-500 mr-2" />
                Teacher's Note
              </h3>
              <p className="text-sm text-yellow-700 mb-3">
                "Please remember to upload photos of your child's completed crafts this week in the feedback section. We love seeing their creativity!"
              </p>
              <p className="text-xs font-medium text-yellow-600">- Mrs. Davis (Admin)</p>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default ParentDashboard;
