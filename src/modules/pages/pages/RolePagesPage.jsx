import { useMemo, useState } from "react";
import { ROLES } from "../../../shared/config/appSettings";
import { useAuth } from "../../auth/hook/useAuth";
import RolePagesModal from "../components/RolePagesModal";
import RolePagesTable from "../components/RolePagesTable";
import { setRolePages } from "../services/pageService";

const ROLE_OPTIONS = [
  { code: "super_admin", name: "Super administrador", scope: "platform" },
  { code: ROLES.ADMIN, name: "Administrador", scope: "branch" },
  { code: ROLES.MESERO, name: "Mesero", scope: "branch" },
  { code: ROLES.CAJERO, name: "Cajero", scope: "branch" },
  { code: ROLES.COCINA, name: "Cocina", scope: "branch" },
  { code: ROLES.BARTENDER, name: "Bartender", scope: "branch" },
];

export default function RolePagesPage() {
  const { user } = useAuth();
  const [selectedRole, setSelectedRole] = useState(null);
  const roles = useMemo(
    () =>
      ROLE_OPTIONS.filter(
        (role) => user?.scope === "platform" || role.scope === "branch"
      ),
    [user?.scope]
  );

  const saveRolePages = async (pageIds) => {
    await setRolePages(selectedRole.code, pageIds);
    setSelectedRole(null);
  };

  return (
    <div className="mx-auto w-full px-4 py-6 md:px-10">
      <RolePagesTable roles={roles} onAssign={setSelectedRole} />
      {selectedRole && (
        <RolePagesModal
          role={selectedRole}
          onSave={saveRolePages}
          onClose={() => setSelectedRole(null)}
        />
      )}
    </div>
  );
}
