import React, { useEffect, useState } from "react";
import { Alert } from "react-bootstrap";
import { API_URLS } from "../constant/Constants";
import { TOKEN } from "../constant/Token";

function FetchPaymentWrapper({ children }) {
  const [paymentStatus, setPaymentStatus] = useState({
    loading: true,
    paid: true,
    valid: false, 
    userType: localStorage.getItem("userType") || null,
    endDate: null,
  });

  const fetchPaymentStatus = async () => {
    try {
      const res = await fetch(API_URLS.PAYMENTS_BY_USER, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${TOKEN}`,
        },
      });
      if (!res.ok) {
        setPaymentStatus((prev) => ({
          ...prev,
          loading: false,
          paid: false,   
          valid: false, 
        }));
        return;
      }

      const data = await res.json();
      if (data?.payment?.user_type) {
        localStorage.setItem("userType", data.payment.user_type);
      }
  
      localStorage.setItem("paid", data.paid ? "true" : "false");
      localStorage.setItem("endDate", data?.payment?.end_date || "");

      setPaymentStatus({
        loading: false,
        paid: data.paid,
        valid: true,
        userType: data?.payment?.user_type || null,
        endDate: data?.payment?.end_date || null,
      });

    } catch (err) {
      console.error("Payment API fetch failed:", err);
      setPaymentStatus((prev) => ({
        ...prev,
        loading: false,
        paid: false,
        valid: false,
      }));
    }
  };

  useEffect(() => {
    fetchPaymentStatus();
    const interval = setInterval(fetchPaymentStatus, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const { loading, paid, valid, endDate } = paymentStatus;

  return (
    <div>
     {!loading && valid && paid === false && endDate !== null && (
      <Alert variant="danger" style={{ marginTop: "10px" }}>
        ⚠️ Your payment has expired <strong>{endDate}</strong>. Please renew to continue using the system.
      </Alert>
    )}
      {!loading && children}
    </div>
  );
}

export default FetchPaymentWrapper;
