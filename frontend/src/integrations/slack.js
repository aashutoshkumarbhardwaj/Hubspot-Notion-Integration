// slack.js

// TODO

const HUBSPOT_BASE = "http://localhost:8000/integrations/hubspot";

export const authorizeHubspot = async (userId, orgId) => {
  const formData = new FormData();
  formData.append("user_id", userId);
  formData.append("org_id", orgId);

  const response = await fetch(`${HUBSPOT_BASE}/authorize`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Failed to authorize HubSpot");
  }

  // backend returns redirect → open popup
  const url = response.url;
  window.open(url, "_blank", "width=600,height=700");
};


export const getHubspotCredentials = async (userId, orgId) => {
  const formData = new FormData();
  formData.append("user_id", userId);
  formData.append("org_id", orgId);

  const response = await fetch(`${HUBSPOT_BASE}/credentials`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Failed to get credentials");
  }

  return await response.json();
};


export const getHubspotItems = async (credentials) => {
  const formData = new FormData();
  formData.append("credentials", JSON.stringify(credentials));

  const response = await fetch(`${HUBSPOT_BASE}/get_hubspot_items`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Failed to fetch HubSpot items");
  }

  return await response.json();
};