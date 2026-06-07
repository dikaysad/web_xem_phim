import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Hls from "hls.js";
import { 
  Play, Pause, RotateCcw, RotateCw, Volume2, VolumeX, 
  Settings, Maximize, ArrowLeft, SkipForward, Subtitles, 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { MOCK_MOVIES } from "../data/mockData";

export const Player = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const controlsTimeoutRef = useRef<NodeJS.Timeout>(null);

  const movie = MOCK_MOVIES.find(m => m.id === id);

  useEffect(() => {
    if (movie && videoRef.current) {
      const video = videoRef.current;
      if (Hls.isSupported()) {
        const hls = new Hls();
        hls.loadSource(movie.videoUrl);
        hls.attachMedia(video);
      } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = movie.videoUrl;
      }
    }
  }, [movie]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const handleProgress = () => {
    if (videoRef.current) {
      const p = (videoRef.current.currentTime / videoRef.current.duration) * 100;
      setProgress(p);
    }
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => setShowControls(false), 3000);
  };

  if (!movie) return null;

  return (
    <div 
      className="h-screen w-full bg-black relative flex items-center justify-center cursor-none"
      onMouseMove={handleMouseMove}
      style={{ cursor: showControls ? "default" : "none" }}
    >
      <video
        ref={videoRef}
        className="w-full h-full"
        onTimeUpdate={handleProgress}
        onClick={togglePlay}
        autoPlay
      />

      <AnimatePresence>
        {showControls && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/60 z-50 flex flex-col justify-between p-8"
          >
            {/* Top Bar */}
            <div className="flex items-center gap-6">
              <button 
                onClick={() => navigate(-1)}
                className="p-3 hover:bg-white/10 rounded-full transition-all"
              >
                <ArrowLeft className="w-8 h-8" />
              </button>
              <div>
                <h2 className="text-2xl font-bold">{movie.title}</h2>
                <p className="text-white/60 text-sm">Now Playing</p>
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="space-y-6">
              {/* Progress Bar */}
              <div className="relative group/progress h-1.5 bg-white/20 rounded-full cursor-pointer overflow-hidden">
                <div 
                  className="absolute top-0 left-0 h-full bg-brand" 
                  style={{ width: `${progress}%` }} 
                />
                <div className="absolute top-0 left-0 w-full h-full opacity-0 group-hover/progress:opacity-100 transition-opacity flex items-center">
                  <div 
                    className="w-4 h-4 bg-brand rounded-full shadow-[0_0_10px_rgba(229,9,20,0.8)]"
                    style={{ marginLeft: `calc(${progress}% - 8px)` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-8">
                  <button onClick={togglePlay} className="p-2 hover:text-brand transition-colors">
                    {isPlaying ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current" />}
                  </button>
                  <button className="p-2 hover:text-brand transition-colors">
                    <RotateCcw className="w-7 h-7" />
                  </button>
                  <button className="p-2 hover:text-brand transition-colors">
                    <RotateCw className="w-7 h-7" />
                  </button>
                  <div className="flex items-center gap-4 group/vol">
                    <button onClick={() => setIsMuted(!isMuted)} className="p-2 hover:text-brand transition-colors">
                      {isMuted ? <VolumeX className="w-7 h-7" /> : <Volume2 className="w-7 h-7" />}
                    </button>
                    <div className="w-0 group-hover/vol:w-24 overflow-hidden transition-all duration-300 h-1 bg-white/20 rounded-full">
                       <div className="h-full bg-white w-full" />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-8">
                  <button className="flex items-center gap-2 px-4 py-2 hover:bg-white/10 rounded-lg transition-all border border-transparent hover:border-white/10">
                    <SkipForward className="w-6 h-6" /> Next Episode
                  </button>
                  <button className="p-2 hover:text-brand transition-colors">
                    <Subtitles className="w-6 h-6" />
                  </button>
                  <button className="p-2 hover:text-brand transition-colors">
                    <Settings className="w-6 h-6" />
                  </button>
                  <button className="p-2 hover:text-brand transition-colors">
                    <Maximize className="w-6 h-6" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
