import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Star, Users, ArrowRight, ShieldCheck, Heart } from 'lucide-react';

const LandingPage = () => {
  const features = [
    {
      icon: <BookOpen className="h-8 w-8 text-blue-500" />,
      title: "Organized Resources",
      description: "Find age-appropriate activities, worksheets, and guides neatly categorized by subject and difficulty.",
      color: "bg-blue-50"
    },
    {
      icon: <Users className="h-8 w-8 text-green-500" />,
      title: "Teacher-Parent Connection",
      description: "Bridging the gap between classroom learning and home activities seamlessly.",
      color: "bg-green-50"
    },
    {
      icon: <Star className="h-8 w-8 text-yellow-500" />,
      title: "Quality Content",
      description: "All resources are vetted and uploaded by verified educators.",
      color: "bg-yellow-50"
    },
    {
      icon: <ShieldCheck className="h-8 w-8 text-purple-500" />,
      title: "Safe & Secure",
      description: "A closed, safe environment focused strictly on early childhood education.",
      color: "bg-purple-50"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white pt-16 pb-32">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-primary-100 blur-3xl opacity-50"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-secondary-100 blur-3xl opacity-50"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight mb-6">
                Discover the Magic of <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-secondary-500">Early Learning</span>
              </h1>
              <p className="text-xl text-slate-600 mb-10 leading-relaxed">
                The centralized digital resource platform connecting preschool teachers, parents, and caregivers with high-quality, engaging educational activities.
              </p>
              
              <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6">
                <Link to="/explore" className="w-full sm:w-auto px-8 py-4 bg-primary-500 hover:bg-primary-600 text-white rounded-full font-bold text-lg shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 flex items-center justify-center">
                  Explore Activities <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
                <Link to="/register" className="w-full sm:w-auto px-8 py-4 bg-white border-2 border-slate-200 hover:border-primary-200 hover:bg-primary-50 text-slate-700 rounded-full font-bold text-lg shadow-sm transition-all flex items-center justify-center">
                  Join for Free
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-slate-50 relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Why Choose The Knight's Chest?</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">Designed with love for little learners and those who guide them.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-shadow border border-slate-100"
              >
                <div className={`${feature.color} w-16 h-16 rounded-2xl flex items-center justify-center mb-6`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-primary-500 to-primary-700 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Heart className="h-16 w-16 mx-auto mb-6 text-primary-200" />
          <h2 className="text-3xl md:text-5xl font-bold mb-6">Ready to unlock their potential?</h2>
          <p className="text-xl text-primary-100 mb-10">
            Join hundreds of teachers and parents sharing the best preschool resources.
          </p>
          <Link to="/register" className="inline-block px-10 py-4 bg-white text-primary-600 rounded-full font-bold text-lg shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1">
            Create Your Free Account
          </Link>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
