import React from "react";
import { Navbar } from "../components/layout/Navbar";
import { HeroBanner } from "../components/hero/HeroBanner";
import { MovieRow } from "../components/movies/MovieRow";
import { MOCK_MOVIES } from "../data/mockData";
import { useAuthStore } from "../store/useAuthStore";

export const Home = () => {
  const { isAuthenticated, openAuthModal } = useAuthStore();
  const movies = MOCK_MOVIES;

  return (
    <div className="min-h-screen bg-black overflow-x-hidden">
      <Navbar />
      <HeroBanner movie={movies[0]} />
      
      <div className="relative z-20 -mt-24 space-y-2">
        <MovieRow title="Trending Now" movies={[...movies, ...movies, ...movies]} />
        <MovieRow title="New Releases" movies={[...movies, ...movies].reverse()} />


        <MovieRow title="Sci-Fi Thrillers" movies={movies.filter(m => m.category === "Sci-Fi")} />
        <MovieRow title="Action Packed" movies={movies.filter(m => m.category === "Action")} />
      </div>

      {/* Live Indicator from Theme */}
      <div className="fixed bottom-8 right-12 z-50 hidden md:flex items-center space-x-2 bg-black/40 backdrop-blur-md p-3 rounded-full border border-white/10 shadow-2xl">
        <div className="flex space-x-2 items-center px-2">
          <span className="w-2 h-2 bg-brand rounded-full animate-pulse"></span>
          <span className="text-[10px] uppercase font-bold tracking-widest text-white/60">Live Stream</span>
        </div>
        <div className="h-4 w-[1px] bg-white/20 mx-1"></div>
        <div className="text-xs font-medium text-white/80 uppercase px-2">UFC 300: Edwards vs Muhammad</div>
      </div>

      <footer className="py-20 px-12 border-t border-white/5 bg-surface-soft mt-20">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-12 opacity-60 text-sm">
          <div className="space-y-4">
            <h3 className="font-bold text-white text-base">CineStream</h3>
            <p>Terms of Use</p>
            <p>Privacy Policy</p>
            <p>Cookie Preferences</p>
          </div>
          <div className="space-y-4">
            <h3 className="font-bold text-white text-base">Explore</h3>
            <p>Browse by Genre</p>
            <p>Latest Releases</p>
            <p>Most Popular</p>
          </div>
          <div className="space-y-4">
            <h3 className="font-bold text-white text-base">Account</h3>
            <p>Profile Settings</p>
            <p>Subscription</p>
            <p>Watch History</p>
          </div>
          <div className="space-y-4">
            <h3 className="font-bold text-white text-base">Social</h3>
            <p>Instagram</p>
            <p>Twitter</p>
            <p>Discord</p>
          </div>
        </div>
        <div className="mt-20 text-center opacity-40 text-xs">
          © 2026 CineStream Premium Platform. All rights reserved. Built with passion for cinematography.
        </div>
      </footer>
    </div>
  );
};
