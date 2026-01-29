export const getToken = () => {
  const tokenDetailsString = localStorage.getItem("userDetails");
  if (!tokenDetailsString) return null;

  try {
    const tokenDetails = JSON.parse(tokenDetailsString);
    return tokenDetails?.idToken ?? null;
  } catch (e) {
    console.error("Error parsing userDetails", e);
    return null;
  }
};
