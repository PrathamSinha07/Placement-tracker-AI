import { Application } from "@/types/application";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
  console.warn(
    "API Client Configuration Warning: process.env.NEXT_PUBLIC_API_URL is undefined or empty. Every database CRUD fetch operation will fall back to safe empty sets."
  );
}

export async function getApplications(userId: string) {
  if (!userId) {
    throw new Error("User ID is required to fetch applications.");
  }

  if (!API_URL) {
    return [];
  }

  try {
    const response = await fetch(`${API_URL}/applications?userId=${encodeURIComponent(userId)}`, {
      method: "GET",
      mode: "cors",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (response.status !== 200 && response.status !== 201) {
      console.warn(`API execution warning: Retrieval response returned non-successful HTTP status code [Status ${response.status}]`);
    }

    if (!response.ok) {
      console.error(`API response failed: Status ${response.status}`);
      return [];
    }

    const data = await response.json();
    
    // Critical deconstruction audit trace log
    console.log("CRITICAL DECONSTRUCTION AUDIT:", data);

    // Recursively unwrap standard AWS proxy envelopes and deep object schemas
    let rawItems: any[] = [];
    if (Array.isArray(data)) rawItems = data;
    else if (data && Array.isArray(data.Items)) rawItems = data.Items;
    else if (data && data.body && Array.isArray(data.body)) rawItems = data.body;
    else if (data && typeof data.body === 'string') {
      try {
        const parsedBody = JSON.parse(data.body);
        if (Array.isArray(parsedBody)) rawItems = parsedBody;
        else if (parsedBody && Array.isArray(parsedBody.Items)) rawItems = parsedBody.Items;
        else if (parsedBody && parsedBody.body && Array.isArray(parsedBody.body)) rawItems = parsedBody.body;
        else rawItems = parsedBody.applications || parsedBody.body || [];
      } catch (e) {
        console.warn("JSON parse error in body parsing:", e);
      }
    } else if (data && Array.isArray(data.applications)) {
      rawItems = data.applications;
    } else if (data && typeof data === 'object') {
      // Extract the first property that holds an array if it's deeply nested
      const foundArray = Object.values(data).find(val => Array.isArray(val));
      if (foundArray) rawItems = foundArray as any[];
    }
    
    // Filter out profile settings rows from job tracking lists
    return rawItems.filter((i: any) => i && !i.isProfile);
  } catch (error: any) {
    console.error("getApplications failed diagnostic fallback:", error);
    return [];
  }
}

export async function createApplication(
  userId: string,
  application: {
    company: string;
    role: string;
    status: string;
    applicationDate: string;
  }
) {
  if (!userId) {
    throw new Error("User ID is required to create an application.");
  }

  if (!API_URL) {
    return { success: false, error: "API configuration is missing" };
  }

  try {
    const response = await fetch(`${API_URL}/applications`, {
      method: "POST",
      mode: "cors",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        company: application.company,
        role: application.role,
        status: application.status,
        applicationDate: application.applicationDate,
        userId,
      }),
    });

    if (response.status !== 200 && response.status !== 201) {
      console.warn(`API execution warning: Creation response returned non-successful HTTP status code [Status ${response.status}]`);
    }

    if (!response.ok) {
      console.error(`API create application failed: Status ${response.status}`);
      return { success: false, error: `API error status ${response.status}` };
    }

    const data = await response.json();
    console.log("CRITICAL DECONSTRUCTION AUDIT (POST):", data);

    if (data && typeof data.body === 'string') {
      try {
        const parsed = JSON.parse(data.body);
        return parsed.body || parsed;
      } catch (e) {}
    }
    
    return data.body || data;
  } catch (error: any) {
    console.error("createApplication failed diagnostic fallback:", error);
    return { success: false, error: error.message || "Failed to create application" };
  }
}

export async function updateApplicationStatus(
  userId: string,
  applicationId: string,
  status: string
) {
  if (!userId) {
    throw new Error("User ID is required to update an application.");
  }

  if (!API_URL) {
    return { success: false, error: "API configuration is missing" };
  }

  try {
    const response = await fetch(`${API_URL}/applications`, {
      method: "PUT",
      mode: "cors",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        applicationId,
        status,
        userId,
      }),
    });

    if (response.status !== 200 && response.status !== 201) {
      console.warn(`API execution warning: Update status response returned non-successful HTTP status code [Status ${response.status}]`);
    }

    if (!response.ok) {
      console.error(`API update application failed: Status ${response.status}`);
      return { success: false, error: `API error status ${response.status}` };
    }

    return await response.json();
  } catch (error: any) {
    console.error("updateApplicationStatus failed diagnostic fallback:", error);
    return { success: false, error: error.message || "Failed to update application" };
  }
}

export async function deleteApplication(userId: string, applicationId: string) {
  if (!userId) {
    throw new Error("User ID is required to delete an application.");
  }

  if (!API_URL) {
    return { success: false, error: "API configuration is missing" };
  }

  try {
    const response = await fetch(`${API_URL}/applications`, {
      method: "DELETE",
      mode: "cors",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        applicationId,
        userId,
      }),
    });

    if (response.status !== 200 && response.status !== 201) {
      console.warn(`API execution warning: Deletion response returned non-successful HTTP status code [Status ${response.status}]`);
    }

    if (!response.ok) {
      console.error(`API delete application failed: Status ${response.status}`);
      return { success: false, error: `API error status ${response.status}` };
    }

    return await response.json();
  } catch (error: any) {
    console.error("deleteApplication failed diagnostic fallback:", error);
    return { success: false, error: error.message || "Failed to delete application" };
  }
}