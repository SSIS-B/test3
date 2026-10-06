import { useState, useEffect } from 'react';
import { collection, query, getDocs, orderBy, where } from 'firebase/firestore';
import { db } from '../firebase/config';
import { Search, BookOpen, Star, ChevronDown } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';

const Explore = () => {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const categories = ['All', 'Math & Numbers', 'Reading & Phonics', 'Arts & Crafts', 'Science', 'Motor Skills'];
  const [searchParams] = useSearchParams();
  const requestedCategory = searchParams.get('category');
  const [categoryFilter, setCategoryFilter] = useState(
    categories.includes(requestedCategory) ? requestedCategory : 'All'
  );

  useEffect(() => {
    fetchResources();
  }, [categoryFilter]);

  const fetchResources = async () => {
    setLoading(true);
    try {
      let q = query(collection(db, 'resources'), orderBy('createdAt', 'desc'));
      
      if (categoryFilter !== 'All') {
        q = query(collection(db, 'resources'), where('category', '==', categoryFilter), orderBy('createdAt', 'desc'));
      }

      const querySnapshot = await getDocs(q);
      const data = [];
      querySnapshot.forEach((doc) => {
        data.push({ id: doc.id, ...doc.data() });
      });
      setResources(data);
    } catch (error) {
      console.error("Error fetching resources:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredResources = resources.filter(res => 
    res.status !== 'pending' && res.status !== 'rejected' && (
    res.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    res.description?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  return (
    <div className="min-h-screen bg-slate-50 pt-8 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header & Search */}
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-extrabold text-slate-900 mb-4">Explore Activities</h1>
          <p className="text-lg text-slate-600 mb-8 max-w-2xl mx-auto">
            Find the perfect learning materials for your little ones. Filter by category, age, or search directly.
          </p>
          
          <div className="max-w-3xl mx-auto flex flex-col md:flex-row gap-4">
            <div className="relative flex-grow">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-12 pr-4 py-4 border-slate-200 rounded-full shadow-sm focus:ring-primary-500 focus:border-primary-500 text-base border outline-none"
                placeholder="Search for worksheets, games, crafts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="relative">
              <select 
                className="appearance-none block w-full md:w-48 pl-4 pr-10 py-4 border-slate-200 rounded-full shadow-sm focus:ring-primary-500 focus:border-primary-500 text-base border outline-none bg-white"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                <ChevronDown className="h-5 w-5 text-slate-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex overflow-x-auto pb-4 mb-8 hide-scrollbar gap-3 justify-center">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`whitespace-nowrap px-6 py-2 rounded-full font-medium text-sm transition-colors ${
                categoryFilter === cat 
                  ? 'bg-primary-500 text-white shadow-md' 
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Results Grid */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          </div>
        ) : filteredResources.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredResources.map((resource) => (
              <div key={resource.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-xl transition-shadow flex flex-col h-full group">
                <div className="h-48 bg-slate-200 relative overflow-hidden">
                  {resource.thumbnailUrl ? (
                    <img src={resource.thumbnailUrl} alt={resource.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-primary-50">
                      <BookOpen className="h-16 w-16 text-primary-200" />
                    </div>
                  )}
                  <div className="absolute top-3 left-3">
                    <span className="px-3 py-1 bg-white/90 backdrop-blur text-xs font-bold text-primary-700 rounded-full shadow-sm">
                      {resource.category || 'Activity'}
                    </span>
                  </div>
                </div>
                <div className="p-5 flex flex-col flex-grow">
                  <h3 className="font-bold text-lg text-slate-900 mb-2 line-clamp-1">{resource.title}</h3>
                  <p className="text-slate-500 text-sm mb-4 line-clamp-2 flex-grow">{resource.description}</p>
                  
                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50">
                    <div className="flex items-center text-yellow-500 text-sm">
                      <Star className="h-4 w-4 fill-current mr-1" />
                      <span className="font-medium text-slate-700">{resource.rating || 'New'}</span>
                    </div>
                    <Link 
                      to={`/resource/${resource.id}`}
                      className="text-primary-600 hover:text-primary-700 font-medium text-sm flex items-center"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm">
            <BookOpen className="h-16 w-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-900 mb-2">No resources found</h3>
            <p className="text-slate-500">Try adjusting your search or category filter.</p>
          </div>
        )}
        
      </div>
    </div>
  );
};

export default Explore;
