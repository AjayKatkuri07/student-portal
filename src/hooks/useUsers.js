import { useState, useEffect, useCallback } from "react";
import {
  getUsers,
  addUser as addUserToServer,
  deleteUser as deleteUserOnServer,
} from "../utils/userStore";

/**
 * Loads students/faculty from the server, with optional filters
 * ({ role, search, branch, department }), and exposes add/delete
 * helpers that persist to the server and then refresh the list.
 */
function useUsers(filters = {}) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Stable string key so the effect only re-runs when filter values
  // actually change, not on every render (filters is a new object each time).
  const filterKey = JSON.stringify(filters);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getUsers(JSON.parse(filterKey));
      setUsers(result);
    } catch (err) {
      setError(err.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey]);

  useEffect(() => {
    load();
  }, [load]);

  const addUser = useCallback(
    async (userData) => {
      const record = await addUserToServer(userData);
      await load();
      return record;
    },
    [load]
  );

  const deleteUser = useCallback(
    async (id) => {
      await deleteUserOnServer(id);
      await load();
    },
    [load]
  );

  return { users, loading, error, addUser, deleteUser, reload: load };
}

export default useUsers;
