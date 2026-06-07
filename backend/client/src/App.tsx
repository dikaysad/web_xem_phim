/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Home } from "./pages/Home";
import { Player } from "./pages/Player";
import { Admin } from "./pages/Admin";
import { Login } from "./pages/Login";
import { Live } from "./pages/Live";
import { useAuthStore } from "./store/useAuthStore";
import { AuthModal } from "./components/auth/AuthModal";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
    },
  },
});

export default function App() {
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/watch/:id" element={<Player />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/login" element={<Login />} />
          <Route path="/live" element={<Live />} />
          <Route path="*" element={<Home />} />
        </Routes>
        <AuthModal />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
