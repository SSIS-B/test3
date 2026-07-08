import React from 'react';
import { Link } from 'react-router-dom';
import { Castle, Heart, Mail } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="flex items-center space-x-2 text-white mb-4">
              <Castle className="h-8 w-8 text-primary-400" />
              <span className="font-bold text-xl">The Knight's Chest</span>
            </Link>
            <p className="text-sm text-slate-400 mb-4">
              A centralized preschool digital resource platform connecting teachers and parents for better early childhood education.
            </p>
          </div>
          
          <div>
            <h3 className="text-white font-semibold mb-4">Explore</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/explore" className="hover:text-primary-400 transition-colors">All Activities</Link></li>
              <li><Link to="/explore?category=math" className="hover:text-primary-400 transition-colors">Math & Numbers</Link></li>
              <li><Link to="/explore?category=reading" className="hover:text-primary-400 transition-colors">Reading & Phonics</Link></li>
              <li><Link to="/explore?category=art" className="hover:text-primary-400 transition-colors">Arts & Crafts</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">For Users</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/register?role=parent" className="hover:text-primary-400 transition-colors">Parent Guide</Link></li>
              <li><Link to="/register?role=teacher" className="hover:text-primary-400 transition-colors">Teacher Portal</Link></li>
              <li><Link to="/login" className="hover:text-primary-400 transition-colors">Log In</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Contact</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center space-x-2">
                <Mail className="h-4 w-4" />
                <span>hello@knightschest.edu</span>
              </li>
              <li>Help Center</li>
              <li>Privacy Policy</li>
              <li>Terms of Service</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-slate-500">
          <p>&copy; {new Date().getFullYear()} The Knight's Chest. All rights reserved.</p>
          <p className="flex items-center mt-2 md:mt-0">
            Made with <Heart className="h-4 w-4 text-red-500 mx-1" /> for early education
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
