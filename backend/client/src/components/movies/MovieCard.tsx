import React, { useState } from "react";
import { Play, Plus, ThumbsUp, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router-dom";
import { Movie } from "../../types";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface MovieCardProps {
  movie: Movie;
  key?: string | number;
}

export const MovieCard = ({ movie }: MovieCardProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const navigate = useNavigate();

  return (
    <div 
      className="relative flex-none w-52 md:w-64 aspect-[2/3] md:aspect-video rounded border border-white/5 overflow-hidden cursor-pointer group shadow-2xl transition-all duration-300 hover:border-white/20 active:scale-95"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => navigate(`/watch/${movie.id}`)}
    >
      <img
        src={movie.poster}
        alt={movie.title}
        className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-300"
      />
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black to-transparent">
        <div className="text-sm font-bold tracking-tight">{movie.title}</div>
      </div>

      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1.1, y: -40 }}
            exit={{ opacity: 0, scale: 0.8, y: 10 }}
            className="absolute z-30 bottom-0 left-0 w-full bg-surface shadow-2xl rounded-lg overflow-hidden"
            style={{ width: "120%", left: "-10%" }}
          >
            <div className="relative aspect-video">
              <img src={movie.backdrop} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                  <Play className="fill-black text-black w-6 h-6 ml-1" />
                </div>
              </div>
            </div>

            <div className="p-4 bg-surface">
              <div className="flex items-center gap-3 mb-4">
                <button className="p-2 bg-white rounded-full text-black hover:bg-white/90">
                  <Play className="fill-black w-4 h-4 ml-0.5" />
                </button>
                <button className="p-2 border border-white/40 rounded-full hover:border-white">
                  <Plus className="w-4 h-4" />
                </button>
                <button className="p-2 border border-white/40 rounded-full hover:border-white">
                  <ThumbsUp className="w-4 h-4" />
                </button>
                <button className="p-2 border border-white/40 rounded-full ml-auto hover:border-white">
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2 mb-2">
                <span className="text-green-500 font-bold text-sm">98% Match</span>
                <span className="border border-white/40 px-1.5 py-0.5 text-[10px] font-bold">16+</span>
                <span className="text-white/60 text-xs">{movie.duration}</span>
                <span className="border border-white/40 px-1 text-[8px] font-bold">HD</span>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="text-white text-xs">{movie.category}</span>
                <span className="text-white/40 text-xs">•</span>
                <span className="text-white text-xs">Thrilling</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
