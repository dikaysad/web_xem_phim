import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";

export const Login = () => {
  const { openAuthModal } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    openAuthModal("login");
    navigate("/", { replace: true });
  }, [openAuthModal, navigate]);

  return null;
};
