import { useContext } from "react";
import { CustomerDataContext } from "../context/customerDataContext";

export function useCustomerData() {
  const context = useContext(CustomerDataContext);
  if (!context)
    throw new Error(
      "useCustomerData phải được sử dụng bên trong CustomerDataProvider",
    );
  return context;
}
