import axios from "axios";
import { getSession } from 'next-auth/react';

export const httpClient = axios.create();
httpClient.defaults.timeout = 5 * 60 * 1000;

if (typeof window === "undefined") {
  try {
    const https = require("https");
    httpClient.defaults.httpsAgent = new https.Agent({
      rejectUnauthorized: false,
    });
  } catch {
    // Ignore in non-Node environments
  }
}

const axiosConfig = {
  headers: {
    "Content-Type": "application/json",
  },
};

const configData = {
  headers: {
    "Content-Type": "multipart/form-data",
  },
};

const downloadHeader = {
  headers: {
    Accept: "text/csv",
  },
};

const downloadHeaderPDF = {
  headers: {
    Accept: "application/pdf",
  },
};

const downloadHeaderEXCEL = {
  headers: {
    Accept: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  },
};

class Api {
  private async prepareConfig(config: any = axiosConfig) {
    const requestConfig = {
      ...config,
      headers: {
        ...config?.headers,
      },
    };
    try {
      if (typeof window !== "undefined" && !window.location.pathname.startsWith("/manage")) {
        return requestConfig;
      }
      const session: any = await getSession();
      if (session && session.accessToken) {
        requestConfig.headers.Authorization = `Bearer ${session.accessToken}`;
      }
    } catch {
      // Unauthenticated / public request
    }
    return requestConfig;
  }

  async POST(url, payload = {}, config: any = axiosConfig) {
    try {
      const requestConfig = await this.prepareConfig(config);
      return await httpClient.post(url, payload, requestConfig);
    } catch (error) {
      console.error("Error in POST request:", error);
      throw error;
    }
  }

  async GET(url, config: any = axiosConfig) {
    try {
      const requestConfig = await this.prepareConfig(config);
      const response = await httpClient.get(url, requestConfig);
      return response.data;
    } catch (error) {
      console.error("Error in GET request:", error);
      throw error;
    }
  }

  async POSTDATA(url, payload = {}, config: any = configData) {
    try {
      const requestConfig = await this.prepareConfig(config);
      return await httpClient.post(url, payload, requestConfig);
    } catch (error) {
      console.error("Error in POSTDATA request:", error);
      throw error;
    }
  }

  async DELETE(url, config: any = axiosConfig) {
    try {
      const requestConfig = await this.prepareConfig(config);
      return await httpClient.delete(url, requestConfig);
    } catch (error) {
      console.error("Error in DELETE request:", error);
      throw error;
    }
  }

  async PUT(url, payload = {}, config: any = axiosConfig) {
    try {
      const requestConfig = await this.prepareConfig(config);
      return await httpClient.put(url, payload, requestConfig);
    } catch (error) {
      console.error("Error in PUT request:", error);
      throw error;
    }
  }

  async PUTDATA(url, payload = {}, config: any = configData) {
    try {
      const requestConfig = await this.prepareConfig(config);
      return await httpClient.put(url, payload, requestConfig);
    } catch (error) {
      console.error("Error in PUTDATA request:", error);
      throw error;
    }
  }

  async PATCH(url, payload = {}, config: any = axiosConfig) {
    try {
      const requestConfig = await this.prepareConfig(config);
      return await httpClient.patch(url, payload, requestConfig);
    } catch (error) {
      console.error("Error in PATCH request:", error);
      throw error;
    }
  }

  async PATCHDATA(url, payload = {}, config: any = configData) {
    try {
      const requestConfig = await this.prepareConfig(config);
      return await httpClient.patch(url, payload, requestConfig);
    } catch (error) {
      console.error("Error in PATCHDATA request:", error);
      throw error;
    }
  }

  async DOWNLOADGETCSV(url, config: any = downloadHeader) {
    try {
      const requestConfig = await this.prepareConfig(config);
      return await httpClient.get(url, requestConfig);
    } catch (error) {
      console.error("Error in CSV Download:", error);
      throw error;
    }
  }

  async DOWNLOADGETPDF(url) {
    try {
      return await httpClient({
        url,
        method: "GET",
        responseType: "blob",
        headers: downloadHeaderPDF.headers,
      });
    } catch (error) {
      console.error("Error in PDF Download:", error);
      throw error;
    }
  }

  async DOWNLOADGETEXCEL(url, config: any = downloadHeaderEXCEL) {
    try {
      const requestConfig = await this.prepareConfig(config);
      return await httpClient.get(url, requestConfig);
    } catch (error) {
      console.error("Error in Excel Download:", error);
      throw error;
    }
  }
}

// Assign to variable before export
const apiInstance = new Api();
export default apiInstance;
