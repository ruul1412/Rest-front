import { Settings2, ShieldCheck } from "lucide-react";

export default function RolePagesTable({ roles, onAssign }) {
  return (
    <div className="w-full">
      <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-gray-800">Páginas por rol</h2>
        <p className="mt-1 text-sm text-gray-400">
          Selecciona un rol para configurar las páginas a las que tiene acceso.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm">
        <table className="w-full min-w-[620px]">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-gray-500">
                Rol
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-gray-500">
                Ámbito
              </th>
              <th className="px-6 py-4 text-right text-xs font-semibold uppercase text-gray-500">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {roles.length === 0 ? (
              <tr>
                <td colSpan={3} className="py-10 text-center text-gray-400">
                  No hay roles disponibles para administrar.
                </td>
              </tr>
            ) : (
              roles.map((role) => (
                <tr
                  key={role.code}
                  className="border-b border-gray-50 transition hover:bg-gray-50"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50">
                        <ShieldCheck size={17} className="text-orange-500" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{role.name}</p>
                        <p className="text-xs text-gray-400">{role.code}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {role.scope === "platform" ? "Plataforma" : "Sucursal"}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => onAssign(role)}
                        className="flex items-center gap-1.5 rounded-lg bg-orange-50 px-3 py-1.5 text-xs font-medium text-orange-600 transition hover:bg-orange-100"
                      >
                        <Settings2 size={14} />
                        Asignar páginas
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
