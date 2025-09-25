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
       console.warn("Payment API did not return 200");
        setPaymentStatus((prev) => ({
          ...prev,
          loading: false,
          paid: false,   
          valid: false, 
        }));
      return;
    }
    const data = await res.json();
    if (data) {
      localStorage.setItem("userType", data?.payment?.user_type || "");
    }
    if (data.status !== undefined && data.paid !== undefined) {
      setPaymentStatus({
        loading: false,
        paid: data.paid,
        valid: true,
        userType: data?.payment?.user_type || null,
      });
    } else {
      setPaymentStatus((prev) => ({
        ...prev,
        loading: false,
        paid: true,
        valid: false,
      }));
    }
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

  const { loading, paid, valid } = paymentStatus;

  return (
    <div>
     
      {!loading && valid && paid == false && (
        <Alert variant="danger" style={{ marginTop: "10px" }}>
          ⚠️ Your payment has expired. Please renew to continue using the system.
        </Alert>
      )}

     
      {!loading && children}
    </div>
  );
}

export default FetchPaymentWrapper;
