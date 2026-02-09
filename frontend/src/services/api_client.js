// Create a custom API client using fetch instead of axios
const createApiClient = () => {
  const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://jiyamughal-backend-deploy.hf.space';
  const timeout = 120000; // 120 seconds timeout

  // Track backend availability
  let backendAvailable = null;
  let lastCheckTime = 0;
  const CHECK_INTERVAL = 30000; // 30 seconds

  // Function to check backend availability
  const checkBackendAvailability = async () => {
    const now = Date.now();
    // Only check if it's been more than 30 seconds since the last check
    if (now - lastCheckTime < CHECK_INTERVAL && backendAvailable !== null) {
      return backendAvailable;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 20000); // 20 second timeout for health check
      
      const response = await fetch(`${baseURL}/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      backendAvailable = response.status === 200;
      lastCheckTime = now;
      
      if (backendAvailable) {
        console.log('Backend health check: AVAILABLE');
      } else {
        console.log('Backend health check: UNAVAILABLE');
      }
    } catch (error) {
      backendAvailable = false;
      lastCheckTime = now;
      console.log('Backend health check: UNAVAILABLE', error.message);
    }

    return backendAvailable;
  };

  // Main API client object
  const apiClient = {
    // Generic request function
    request: async (url, options = {}) => {
      // Log the request for debugging
      console.log(`Making request to: ${baseURL}${url}`);
      console.log('Request method:', options.method || 'GET');
      console.log('Request headers:', options.headers);

      // Add auth token if available
      const token = localStorage.getItem('access_token');
      const headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
        'Expires': '0',
        ...options.headers
      };

      if (token) {
        headers.Authorization = `Bearer ${token}`;
        console.log('JWT token attached to request');
      } else {
        console.log('No JWT token found for request');
      }

      // Prepare request options
      const requestOptions = {
        ...options,
        headers,
      };

      // Add request body if present
      if (options.data) {
        if (url.includes('/auth/login') || url.includes('/auth/register')) {
          console.log('Request payload (sensitive data hidden):', {
            ...options.data,
            password: '[HIDDEN]'
          });
        } else {
          console.log('Request payload:', options.data);
        }
        
        requestOptions.body = JSON.stringify(options.data);
      }

      try {
        // Create AbortController for timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        const response = await fetch(baseURL + url, {
          ...requestOptions,
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        // Log response
        console.log(`Response received: ${url} - Status: ${response.status}`);
        
        // Parse response data
        let responseData = null;
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          responseData = await response.json();
        } else {
          responseData = await response.text();
        }
        
        console.log('Response data:', responseData);

        // Update backend availability on successful response
        if (response.status >= 200 && response.status < 300) {
          backendAvailable = true;
          lastCheckTime = Date.now();
        }

        // Handle different response statuses
        if (response.status === 401) {
          // Clear auth tokens if unauthorized
          localStorage.removeItem('access_token');
          localStorage.removeItem('user');
          // Optionally redirect to login
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
          throw new Error('Unauthorized');
        } else if (response.status >= 500) {
          // Server error
          console.error('Server error occurred. This may be due to Hugging Face Spaces cold starts. Please try again in a moment.');
          // Update backend availability on server error
          backendAvailable = false;
          lastCheckTime = Date.now();
          throw new Error(`Server error: ${response.status}`);
        } else if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        return {
          status: response.status,
          data: responseData,
          headers: response.headers
        };
      } catch (error) {
        console.log(`Response error: ${url} - Error:`, error.message);
        
        if (error.name === 'AbortError') {
          console.error('Request timed out. This is common with Hugging Face Spaces due to cold starts. The backend may be waking up. Please wait a moment and try again.');
          // Update backend availability on timeout
          backendAvailable = false;
          lastCheckTime = Date.now();
          throw new Error('Request timeout');
        } else if (error.name === 'TypeError' && error.message.includes('fetch')) {
          console.error('Network error or CORS issue. This is often due to Hugging Face Spaces cold starts. The backend may be waking up. Please wait a moment and try again.');
          // Update backend availability on network error
          backendAvailable = false;
          lastCheckTime = Date.now();
          throw new Error('Network error');
        }

        throw error;
      }
    },

    // GET request
    get: async (url, options = {}) => {
      return apiClient.request(url, { ...options, method: 'GET' });
    },

    // POST request
    post: async (url, data, options = {}) => {
      return apiClient.request(url, { ...options, method: 'POST', data });
    },

    // PUT request
    put: async (url, data, options = {}) => {
      return apiClient.request(url, { ...options, method: 'PUT', data });
    },

    // DELETE request
    delete: async (url, options = {}) => {
      return apiClient.request(url, { ...options, method: 'DELETE' });
    },

    // Check backend health
    checkBackendHealth: async () => {
      try {
        const response = await apiClient.get('/health');
        return response.status === 200;
      } catch (error) {
        console.error('Backend health check failed:', error.message);
        return false;
      }
    }
  };

  return apiClient;
};

export default createApiClient();