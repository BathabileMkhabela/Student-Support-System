const getUserRoles = () => {
  const rolesData = localStorage.getItem("rolesName");
  if (!rolesData) return null;

  try {
    const roles = JSON.parse(rolesData); // expects ["ADMIN","TUTOR","STUDENT"]
    return new Set(roles);
  } catch {
    return null;
  }
};

export default getUserRoles;
