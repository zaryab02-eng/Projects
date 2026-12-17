import { useApp } from "../../context/useApp";
import { users } from "../../data/seedData";

function RoleSwitcher() {
  const { user, setUserId } = useApp();

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="sr-only">Account</span>
      <select
        value={user.id}
        onChange={(e) => setUserId(e.target.value)}
        className="text-sm font-semibold max-w-full"
      >
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name} ({u.role})
          </option>
        ))}
      </select>
    </label>
  );
}

export default RoleSwitcher;
