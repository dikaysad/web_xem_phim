import React, { useState } from "react";
import { Play, Info, Plus, Volume2, VolumeX, User } from "lucide-react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { Movie } from "../../types";
import { useAuthStore } from "../../store/useAuthStore";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface HeroBannerProps {
  movie: Movie;
}

export const HeroBanner = ({ movie }: HeroBannerProps) => {
  const { isAuthenticated, openAuthModal } = useAuthStore();
  const [isMuted, setIsMuted] = useState(true);
  const navigate = useNavigate();

  return (
    <div className="relative h-[95vh] w-full overflow-hidden">
      {/* Background Media */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 cinematic-overlay-r z-10" />
        <div className="absolute inset-0 cinematic-overlay-t z-10" />
        <img
          src={movie.backdrop}
          alt={movie.title}
          className="w-full h-full object-cover object-top opacity-80"
        />
      </div>

      {/* Content */}
      <div className="relative z-20 h-full flex flex-col justify-center px-4 md:px-12 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="flex items-center gap-3 mb-6">
            <span className="px-2 py-0.5 bg-brand text-[10px] font-bold rounded uppercase tracking-widest">Original</span>
            <span className="text-yellow-400 text-sm font-bold">98% Match</span>
            <span className="text-gray-400 text-sm">{movie.year}</span>
            <span className="px-1.5 border border-gray-500 text-[10px] text-gray-400">4K ULTRA HD</span>
          </div>

          <h1 className="text-7xl md:text-8xl font-black mb-6 tracking-tighter uppercase leading-[0.9] drop-shadow-2xl">
            {movie.title.split(" ").map((word, i) => (
              <span key={i} className={cn("block", i > 0 && "text-gray-400")}>{word}</span>
            ))}
          </h1>

          <p className="text-lg md:text-xl text-gray-200 mb-10 max-w-lg leading-relaxed font-medium">
            {movie.description}
          </p>

          <div className="flex items-center gap-4 flex-wrap">
            <button 
              onClick={() => navigate(`/watch/${movie.id}`)}
              className="px-8 py-3 bg-white text-black font-bold rounded-sm flex items-center gap-3 hover:bg-gray-200 transition-all active:scale-95 shadow-xl cursor-pointer"
            >
              <Play className="fill-black w-5 h-5" /> Play Now
            </button>
            <button className="px-8 py-3 bg-gray-500/30 backdrop-blur-md text-white font-bold rounded-sm flex items-center gap-3 hover:bg-gray-500/50 transition-all border border-white/20 cursor-pointer">
              <Info className="w-5 h-5" /> More Info
            </button>

          </div>
        </motion.div>
      </div>

      {/* Floating Indicators */}
      <div className="absolute right-0 bottom-32 flex items-center gap-4 z-20 px-4 md:px-12">
        <button 
          onClick={() => setIsMuted(!isMuted)}
          className="p-3 bg-transparent border-2 border-white/20 rounded-full hover:bg-white/10 transition-all"
        >
          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
        <div className="bg-black/50 border-l-4 border-brand py-2 px-6 backdrop-blur-md">
          <span className="text-lg font-bold">16+</span>
        </div>
      </div>
    </div>
  );
};
