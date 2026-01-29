export const TOKEN = (() => {
  const tokenDetailsString = localStorage.getItem("userDetails");
  if (tokenDetailsString) {
    try {
      const tokenDetails = JSON.parse(tokenDetailsString);
      return tokenDetails ? tokenDetails.idToken : null;
    } catch (e) {
      console.error("Error parsing userDetails from localStorage", e);
      return null;
    }
  }
  return null;
})();


