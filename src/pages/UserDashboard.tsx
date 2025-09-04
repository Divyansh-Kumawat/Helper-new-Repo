import React, { useState } from 'react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { serviceService } from '../services/serviceService';
import { bookingService } from '../services/bookingService';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { 
  Search, 
  Home as HomeIcon, 
  Wrench, 
  Zap, 
  Scissors, 
  Car, 
  Users,
  Clock,
  Star,
  MapPin,
  Phone,
  MessageCircle
} from 'lucide-react';

const UserDashboard: React.FC = () => {
  const { user } = useUser();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [services, setServices] = useState<any[]>([]);
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [servicesData, bookingsData] = await Promise.all([
          serviceService.getAllServices(undefined, undefined, 1, 6),
          bookingService.getUserBookings(undefined, 1, 5)
        ]);
        
        setServices(servicesData.services || []);
        setRecentBookings(bookingsData.bookings || []);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleServiceBooking = (service: any) => {
    navigate('/book-service', { state: { service: service.name, serviceId: service._id, category: service.category } });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate('/book-service', { state: { searchQuery } });
    }
  };

  const getServiceIcon = (serviceName: string) => {
    const iconMap: { [key: string]: any } = {
      'Home Cleaning': HomeIcon,
      'House Cleaning': HomeIcon,
      'Plumbing': Wrench,
      'Electrical Work': Zap,
      'Electrical': Zap,
      'Car Washing': Car,
      'Gardening': HomeIcon,
      'Hair Cutting': Scissors,
      'Painting': HomeIcon,
      'Carpentry': Wrench,
      'AC Repair': Zap
    };
    return iconMap[serviceName] || HomeIcon;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#00B9F7] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-[#00B9F7] to-blue-600 rounded-2xl text-white p-8 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.name}!</h1>
              <p className="text-blue-100 text-lg">What service do you need today?</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">₹{user?.wallet || 500}</div>
              <div className="text-blue-100">Wallet Balance</div>
            </div>
          </div>
        </div>

        {/* Search Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <form onSubmit={handleSearch} className="flex space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#00B9F7] focus:border-transparent text-lg"
                placeholder="Search for services like 'plumbing', 'cleaning', 'electrical'..."
              />
            </div>
            <button
              type="submit"
              className="bg-[#00B9F7] text-white px-8 py-4 rounded-xl hover:bg-blue-600 transition-colors font-medium"
            >
              Search Services
            </button>
          </form>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Services Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Popular Services</h2>
              <div className="grid md:grid-cols-2 gap-6">
                {services.map((service, index) => {
                  const ServiceIcon = getServiceIcon(service.name);
                  return (
                    <div
                      key={index}
                      onClick={() => handleServiceBooking(service)}
                      className="border border-gray-200 rounded-xl p-6 hover:border-[#00B9F7] hover:shadow-lg transition-all cursor-pointer group"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center group-hover:bg-[#00B9F7] group-hover:text-white transition-colors">
                          <ServiceIcon className="w-6 h-6 text-[#00B9F7] group-hover:text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg text-gray-900">{service.name}</h3>
                          <p className="text-[#00B9F7] font-medium">₹{service.basePrice?.min}-{service.basePrice?.max}</p>
                          <p className="text-sm text-gray-500 capitalize">{service.category} service</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Unprofessional Services */}
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Need General Help?</h2>
              <p className="text-gray-600 mb-6">
                For tasks that don't require specialized skills, book our casual helpers for everyday assistance.
              </p>
              <button
                onClick={() => navigate('/book-service', { state: { category: 'casual' } })}
                className="bg-green-500 text-white px-8 py-4 rounded-xl hover:bg-green-600 transition-colors font-medium flex items-center space-x-2"
              >
                <Users className="w-5 h-5" />
                <span>Book Casual Helper</span>
              </button>
            </div>

            {/* How It Works */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">How Helper Works</h2>
              <div className="space-y-4">
                {[
                  { step: 1, title: "Book your service", desc: "Choose the service you need" },
                  { step: 2, title: "Request sent to Helper", desc: "Available helpers get notified" },
                  { step: 3, title: "Helper connects via chat", desc: "Direct communication starts" },
                  { step: 4, title: "Discuss requirements", desc: "Share details and requirements" },
                  { step: 5, title: "Negotiate pricing", desc: "Agree on fair pricing" },
                  { step: 6, title: "Payment process", desc: "Secure payment handling" },
                  { step: 7, title: "Helper arrives", desc: "Service within 2 working days" }
                ].map((item, index) => (
                  <div key={index} className="flex items-center space-x-4">
                    <div className="w-8 h-8 bg-[#00B9F7] rounded-full flex items-center justify-center text-white font-semibold text-sm">
                      {item.step}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{item.title}</h4>
                      <p className="text-gray-600 text-sm">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Recent Requests */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Recent Bookings</h3>
              <div className="space-y-4">
                {recentBookings.length > 0 ? recentBookings.map((booking) => (
                  <div key={booking._id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-gray-900">{booking.serviceName}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        booking.status === 'completed' 
                          ? 'bg-green-100 text-green-800' 
                          : booking.status === 'in_progress'
                          ? 'bg-blue-100 text-blue-800'
                          : booking.status === 'accepted'
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {booking.status.replace('_', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm mb-2">
                      {booking.helperId?.userId?.name || 'Waiting for helper...'}
                    </p>
                    <div className="flex items-center space-x-2 text-gray-500 text-xs">
                      <Clock className="w-4 h-4" />
                      <span>{new Date(booking.createdAt).toLocaleDateString()}</span>
                    </div>
                    {(booking.status === 'accepted' || booking.status === 'in_progress') && booking.chatId && (
                      <button 
                        onClick={() => navigate(`/chat/${booking.chatId}`)}
                        className="w-full mt-3 bg-[#00B9F7] text-white py-2 rounded-lg text-sm hover:bg-blue-600 transition-colors flex items-center justify-center space-x-2"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Chat with Helper</span>
                      </button>
                    )}
                  </div>
                )) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>No bookings yet</p>
                    <p className="text-sm">Book your first service to get started!</p>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button className="w-full text-left p-3 rounded-lg border border-gray-200 hover:border-[#00B9F7] hover:bg-blue-50 transition-all flex items-center space-x-3">
                  <MapPin className="w-5 h-5 text-[#00B9F7]" />
                  <span>Emergency Service</span>
                </button>
                <button className="w-full text-left p-3 rounded-lg border border-gray-200 hover:border-[#00B9F7] hover:bg-blue-50 transition-all flex items-center space-x-3">
                  <Star className="w-5 h-5 text-[#00B9F7]" />
                  <span>Rate Recent Service</span>
                </button>
                <button className="w-full text-left p-3 rounded-lg border border-gray-200 hover:border-[#00B9F7] hover:bg-blue-50 transition-all flex items-center space-x-3">
                  <Phone className="w-5 h-5 text-[#00B9F7]" />
                  <span>Contact Support</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default UserDashboard;