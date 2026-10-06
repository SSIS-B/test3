import { useEffect, useState } from 'react';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { BookOpen, GraduationCap, Search, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase/config';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResources = async () => {
      try {
        const resourcesQuery = query(
          collection(db, 'resources'),
          orderBy('createdAt', 'desc'),
          limit(24)
        );
        const snapshot = await getDocs(resourcesQuery);
        setResources(snapshot.docs
          .map(resourceDoc => ({ id: resourceDoc.id, ...resourceDoc.data() }))
          .filter(resource => resource.status !== 'pending' && resource.status !== 'rejected'));
      } catch (error) {
        console.error('Error fetching student resources:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchResources();
  }, []);

  const subjects = [...new Set(resources.map(resource => resource.category).filter(Boolean))];
  const displayName = user?.displayName || user?.email;

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-sm font-semibold text-primary-600 mb-2">STUDENT SPACE</p>
            <h1 className="text-3xl font-extrabold text-slate-900">Welcome, {displayName}</h1>
            <p className="text-slate-500 mt-2">Pick an activity and keep learning at your own pace.</p>
          </div>
          <Link to="/explore" className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors">
            <Search className="h-5 w-5" /> Find an activity
          </Link>
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8" aria-label="Learning library overview">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-blue-50 text-blue-600"><BookOpen className="h-6 w-6" /></div>
            <div>
              <p className="text-sm text-slate-500">Activities ready to explore</p>
              <p className="text-2xl font-bold text-slate-900">{loading ? '...' : resources.length}</p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-amber-50 text-amber-600"><GraduationCap className="h-6 w-6" /></div>
            <div>
              <p className="text-sm text-slate-500">Subjects to discover</p>
              <p className="text-2xl font-bold text-slate-900">{loading ? '...' : subjects.length}</p>
            </div>
          </div>
        </section>

        <section className="bg-gradient-to-r from-primary-600 to-secondary-500 rounded-2xl p-6 sm:p-8 text-white mb-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div className="flex items-start gap-4">
            <Sparkles className="h-7 w-7 shrink-0 mt-1" />
            <div>
              <h2 className="text-xl sm:text-2xl font-bold mb-2">Your next discovery starts here</h2>
              <p className="text-white/90">Browse activities shared by your teachers and choose what you want to practice.</p>
            </div>
          </div>
          <Link to="/explore" className="shrink-0 inline-flex items-center justify-center px-5 py-3 bg-white text-primary-700 rounded-xl font-semibold hover:bg-slate-50 transition-colors">
            Browse library
          </Link>
        </section>

        <section>
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Recently published</h2>
              <p className="text-sm text-slate-500 mt-1">Activities available to students</p>
            </div>
            <Link to="/explore" className="text-sm font-semibold text-primary-700 hover:text-primary-800">View all</Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500" /></div>
          ) : resources.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {resources.slice(0, 6).map(resource => (
                <article key={resource.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
                  <div className="h-40 bg-primary-50">
                    {resource.thumbnailUrl ? (
                      <img src={resource.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-primary-300"><BookOpen className="h-12 w-12" /></div>
                    )}
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <p className="text-xs font-semibold text-primary-700 mb-2">{resource.category || 'Activity'}{resource.ageGroup ? ` · ${resource.ageGroup}` : ''}</p>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">{resource.title}</h3>
                    <p className="text-sm text-slate-600 line-clamp-2 flex-1">{resource.description}</p>
                    <Link to={`/resource/${resource.id}`} className="mt-4 text-sm font-semibold text-primary-700 hover:text-primary-800">Open activity</Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl px-6 py-12 text-center">
              <BookOpen className="h-10 w-10 text-slate-300 mx-auto mb-3" />
              <h3 className="font-bold text-slate-900">No activities published yet</h3>
              <p className="text-sm text-slate-500 mt-1">Check back after your teachers share their first activities.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default StudentDashboard;