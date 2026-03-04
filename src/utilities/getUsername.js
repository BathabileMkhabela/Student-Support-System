const getUsername = () => {
  const username = localStorage.getItem("username");
  return username || null;
};

export default getUsername;
