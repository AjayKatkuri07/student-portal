import { useState, useEffect } from "react";

/**
 * Custom hook to fetch JSON data from a given URL.
 * Demonstrates useState + useEffect working together with
 * loading / error / data states, and a manual refetch trigger.
 */
function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadFlag, setReloadFlag] = useState(0);

  useEffect(() => {
    let isCancelled = false;

    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }
        const json = await response.json();
        if (!isCancelled) {
          setData(json);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err.message || "Something went wrong");
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    fetchData();

    // cleanup avoids setting state on an unmounted component
    return () => {
      isCancelled = true;
    };
  }, [url, reloadFlag]);

  const refetch = () => setReloadFlag((prev) => prev + 1);

  return { data, loading, error, refetch };
}

export default useFetch;
