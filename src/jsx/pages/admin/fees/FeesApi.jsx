import { TOKEN } from "../../../constant/Token"; 
import { API_URLS } from "../../../constant/Constants";

export const fetchStudentsApi = async (payload = null) => { 
  try {
    const res = await fetch(
      API_URLS.STUDENTS_PAYMENTS_DATA,
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${TOKEN}`,
          "Content-Type": "application/json",
        },
        body: payload ? JSON.stringify(payload) : undefined, 
      }
    );

    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

    return await res.json();
  } catch (error) {
    console.error("Error fetching students:", error);
    throw error;
  }
};


export const fetchLocationsApi = async () => {
  try {
    const res = await fetch(
      API_URLS.LOCATIONS,
      {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${TOKEN}`,
        },
      }
    );

    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

    return await res.json();
  } catch (error) {
    console.error("Error fetching locations:", error);
    throw error;
  }
};

export const fetchConceptsApi = async (locationId) => {
  try {
    const res = await fetch(
     API_URLS.CONCEPTS_LOCATIONS,
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ location_id: locationId }),
      }
    );

    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

    return await res.json();
  } catch (error) {
    console.error("Error fetching concepts:", error);
    throw error;
  }
};
