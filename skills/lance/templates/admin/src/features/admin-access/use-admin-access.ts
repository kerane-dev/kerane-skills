// Droits de l'utilisateur connecté dans l'admin.
// À utiliser dans la route racine de l'admin : sans isAdmin, rediriger vers la connexion.
// Le backend revérifie TOUJOURS les droits (requireAdmin) : ce hook ne sert qu'à l'affichage.
import { useQuery } from "convex/react";
import { api } from "../../convex/api";

export function useAdminAccess() {
  const me = useQuery(api.admins.me, {}) as { isAdmin: boolean; isSuperAdmin: boolean } | null | undefined;
  return {
    loading: me === undefined,
    isAdmin: me?.isAdmin ?? false,
    isSuperAdmin: me?.isSuperAdmin ?? false,
  };
}
