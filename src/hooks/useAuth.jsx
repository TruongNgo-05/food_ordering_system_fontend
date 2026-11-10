import { useContext } from "react";
import { AuthContext } from "../context/authContext";

//Mục đích của nó là lấy dữ liệu từ AuthContext dễ dàng hơn.

export const useAuth = () => {
  return useContext(AuthContext);
};
