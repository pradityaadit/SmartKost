import React from 'react';
import { motion } from 'framer-motion';
import { Building2, MapPin, Wifi, Car, Shield } from 'lucide-react';
import { Button } from '../ui/Button';

interface HomePageProps {
  onPageChange: (page: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onPageChange }) => {
  const features = [
    { icon: Wifi, title: 'WiFi Gratis', desc: 'Internet cepat 24/7' },
    { icon: Car, title: 'Parkir Luas', desc: 'Area parkir yang aman' },
    { icon: Shield, title: 'Keamanan 24/7', desc: 'Security dan CCTV' },
    { icon: MapPin, title: 'Lokasi Strategis', desc: 'Dekat kampus & kota' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50">
      {/* Hero Section with Parallax */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <motion.div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: 'url(https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=1200)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: 'fixed'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/80 to-emerald-900/80 z-10" />
        
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="relative z-20 text-center text-white max-w-4xl mx-auto px-4"
        >
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, type: "spring", damping: 15 }}
            className="mb-8"
          >
            <Building2 className="w-24 h-24 mx-auto mb-6 text-emerald-400" />
          </motion.div>
          
          <motion.h1
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-white to-emerald-200 bg-clip-text text-transparent"
          >
            Kos Modern
          </motion.h1>
          
          <motion.p
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-xl md:text-2xl mb-8 text-blue-100"
          >
            Hunian nyaman dengan fasilitas lengkap untuk kehidupan yang lebih baik
          </motion.p>
          
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Button 
              size="lg" 
              onClick={() => onPageChange('rooms')}
              className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800"
            >
              Lihat Kamar Tersedia
            </Button>
            <Button 
              size="lg" 
              variant="secondary"
              onClick={() => onPageChange('about')}
            >
              Tentang Kami
            </Button>
          </motion.div>
        </motion.div>

        {/* Floating elements */}
        <motion.div
          animate={{ y: [-20, 20, -20] }}
          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
          className="absolute top-20 right-20 w-20 h-20 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/20"
        />
        <motion.div
          animate={{ y: [20, -20, 20] }}
          transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
          className="absolute bottom-20 left-20 w-16 h-16 bg-emerald-400/20 rounded-full backdrop-blur-sm"
        />
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white/50 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4">
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-slate-800 mb-4">Mengapa Memilih Kami?</h2>
            <p className="text-xl text-slate-600">Fasilitas terbaik untuk kenyamanan Anda</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ y: 50, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.05 }}
                  className="bg-white/70 backdrop-blur-lg rounded-2xl p-6 text-center shadow-xl border border-white/20"
                >
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-800 mb-2">{feature.title}</h3>
                  <p className="text-slate-600">{feature.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-emerald-600">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center px-4"
        >
          <h2 className="text-4xl font-bold text-white mb-6">
            Siap Menemukan Rumah Kedua Anda?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Bergabunglah dengan ratusan penghuni yang sudah merasakan kenyamanan tinggal di sini
          </p>
          <Button
            size="lg"
            variant="secondary"
            onClick={() => onPageChange('rooms')}
          >
            Mulai Sekarang
          </Button>
        </motion.div>
      </section>
    </div>
  );
};